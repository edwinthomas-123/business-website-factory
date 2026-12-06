import fs from 'node:fs';
import path from 'node:path';
import { execSync, spawn } from 'node:child_process';
import { chromium } from 'playwright';
import { PRESETS } from '../src/registry/presets';
import { buildInventory } from './build-index';

interface QcReport {
  presetId: string;
  repoName: string;
  buildPassed: boolean;
  testsPassed: boolean;
  statusLabel: string;
  checkedAt: string;
  checks: {
    hasRequiredFiles: boolean;
    hasImages: boolean;
    nextBuildOk: boolean;
    desktopOverflowOk: boolean;
    mobileOverflowOk: boolean;
    imagesLoadedOk: boolean;
    seoMetadataOk: boolean;
    innerRoutesOk: boolean;
    consoleErrors: string[];
  };
  screenshots: {
    desktopHome: string;
    mobileHome: string;
    innerPage: string;
  };
}

function ensureSharedNodeModules(rootDir: string): string {
  const sharedDir = path.join(rootDir, '.cache', 'preset-deps');
  const sharedNm = path.join(sharedDir, 'node_modules');
  if (fs.existsSync(path.join(sharedNm, 'next', 'package.json'))) {
    return sharedNm;
  }
  fs.mkdirSync(sharedDir, { recursive: true });
  const firstPresetPkg = path.join(rootDir, PRESETS[0].websiteFolder, 'package.json');
  if (!fs.existsSync(firstPresetPkg)) {
    throw new Error('Generate presets first via npm run factory:generate');
  }
  fs.copyFileSync(firstPresetPkg, path.join(sharedDir, 'package.json'));
  console.log('Installing shared preset dependencies once into .cache/preset-deps ...');
  execSync('npm install', { cwd: sharedDir, stdio: 'inherit' });
  return sharedNm;
}

async function waitForHttp(url: string, timeoutMs = 20_000): Promise<boolean> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  return false;
}

async function verifyOnePreset(
  preset: (typeof PRESETS)[number],
  rootDir: string,
  sharedNm: string,
  browser: Awaited<ReturnType<typeof chromium.launch>>,
  port: number,
  skipBuild: boolean
): Promise<QcReport> {
  const presetDir = path.join(rootDir, preset.websiteFolder);
  const nmLink = path.join(presetDir, 'node_modules');
  const screenshotsDir = path.join(presetDir, 'screenshots');
  fs.mkdirSync(screenshotsDir, { recursive: true });

  const hasRequiredFiles = ['package.json', 'README.md', '.env.example', 'src/app/page.tsx', 'src/data/site.config.json'].every(
    (f) => fs.existsSync(path.join(presetDir, f))
  );
  const hasImages = fs.existsSync(path.join(presetDir, 'assets/images/image-manifest.json'));

  // Link shared node_modules via directory junction on Windows (or symlink on Unix)
  if (!fs.existsSync(nmLink)) {
    fs.symlinkSync(sharedNm, nmLink, 'junction');
  }

  let nextBuildOk = true;
  if (!skipBuild) {
    try {
      execSync('npx next build', {
        cwd: presetDir,
        stdio: 'pipe',
        timeout: 120_000,
      });
    } catch {
      nextBuildOk = false;
    }
  }

  let desktopOverflowOk = false;
  let mobileOverflowOk = false;
  let imagesLoadedOk = false;
  let seoMetadataOk = false;
  let innerRoutesOk = false;
  const consoleErrors: string[] = [];

  if (nextBuildOk && fs.existsSync(path.join(presetDir, '.next'))) {
    const server = spawn(
      process.platform === 'win32' ? 'npx.cmd' : 'npx',
      ['next', 'start', '-p', String(port)],
      { cwd: presetDir, stdio: 'ignore', shell: process.platform === 'win32' }
    );

    try {
      const baseUrl = `http://127.0.0.1:${port}`;
      const up = await waitForHttp(baseUrl, 35_000);
      if (up) {
        const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
        page.on('pageerror', (e) => consoleErrors.push(e.message));
        page.on('console', (msg) => {
          if (msg.type() === 'error') consoleErrors.push(msg.text());
        });

        try {
          await page.goto(baseUrl, { waitUntil: 'load', timeout: 30_000 });
          await page.waitForTimeout(400);

          await page.screenshot({
            path: path.join(screenshotsDir, 'desktop-home.png'),
            fullPage: false,
          });

          await page.evaluate(async () => {
            window.scrollTo(0, document.body.scrollHeight / 2);
            await new Promise((r) => setTimeout(r, 250));
            window.scrollTo(0, document.body.scrollHeight);
            await new Promise((r) => setTimeout(r, 400));
            window.scrollTo(0, 0);
          });
          await page.waitForTimeout(500);

          // Check SEO metadata & layout
          const metaCheck = await page.evaluate(() => {
            const title = document.title.trim();
            const desc = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
            const h1 = document.querySelector('h1')?.textContent?.trim() || '';
            const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;
            const imgs = Array.from(document.querySelectorAll('img'));
            const brokenImgs = imgs.filter((i) => !i.complete || i.naturalWidth === 0).length;
            return { title, desc, h1, overflow, brokenImgs, imgCount: imgs.length };
          });

          seoMetadataOk = metaCheck.title.length > 2 && metaCheck.desc.length > 5 && metaCheck.h1.length > 2;
          desktopOverflowOk = !metaCheck.overflow;
          imagesLoadedOk = metaCheck.brokenImgs === 0;

          // Mobile viewport check & screenshot
          await page.setViewportSize({ width: 390, height: 844 });
          await page.waitForTimeout(250);
          const mobileOverflow = await page.evaluate(
            () => document.documentElement.scrollWidth > document.documentElement.clientWidth
          );
          mobileOverflowOk = !mobileOverflow;
          await page.screenshot({
            path: path.join(screenshotsDir, 'mobile-home.png'),
            fullPage: false,
          });

          // Inner routes check & screenshot
          await page.setViewportSize({ width: 1440, height: 900 });
          const rAbout = await page.goto(`${baseUrl}/about`, { waitUntil: 'load', timeout: 25_000 });
          const rCat = await page.goto(`${baseUrl}/catalog`, { waitUntil: 'load', timeout: 25_000 });
          await page.waitForTimeout(250);
          await page.screenshot({
            path: path.join(screenshotsDir, 'inner-page.png'),
            fullPage: false,
          });
          const rContact = await page.goto(`${baseUrl}/contact`, { waitUntil: 'load', timeout: 25_000 });
          innerRoutesOk =
            Boolean(rAbout?.ok()) && Boolean(rCat?.ok()) && Boolean(rContact?.ok());
        } catch (navErr) {
          consoleErrors.push(navErr instanceof Error ? navErr.message : String(navErr));
        } finally {
          await page.close();
        }
      }
    } finally {
      if (process.platform === 'win32' && server.pid) {
        try {
          execSync(`taskkill /PID ${server.pid} /T /F`, { stdio: 'ignore' });
        } catch {
          server.kill('SIGKILL');
        }
      } else {
        server.kill('SIGKILL');
      }
    }
  }

  // Clean temporary junction & .next build output to preserve disk space on F:
  try {
    if (fs.existsSync(nmLink)) fs.rmSync(nmLink, { recursive: true, force: true });
    const nextDir = path.join(presetDir, '.next');
    if (fs.existsSync(nextDir)) fs.rmSync(nextDir, { recursive: true, force: true });
  } catch {
    // ignore cleanup error
  }

  const testsPassed =
    hasRequiredFiles &&
    hasImages &&
    nextBuildOk &&
    desktopOverflowOk &&
    mobileOverflowOk &&
    imagesLoadedOk &&
    seoMetadataOk &&
    innerRoutesOk &&
    consoleErrors.length === 0;

  const report: QcReport = {
    presetId: preset.presetId,
    repoName: preset.repoName,
    buildPassed: nextBuildOk,
    testsPassed,
    statusLabel: testsPassed
      ? 'passed-build-and-playwright-qc'
      : nextBuildOk
        ? 'build-ok-qc-partial'
        : 'build-failed',
    checkedAt: new Date().toISOString(),
    checks: {
      hasRequiredFiles,
      hasImages,
      nextBuildOk,
      desktopOverflowOk,
      mobileOverflowOk,
      imagesLoadedOk,
      seoMetadataOk,
      innerRoutesOk,
      consoleErrors,
    },
    screenshots: preset.screenshotPaths,
  };

  fs.writeFileSync(path.join(presetDir, 'qc-report.json'), JSON.stringify(report, null, 2));
  return report;
}

async function main() {
  const args = process.argv.slice(2);
  const fromArg = Number(args.find((a) => a.startsWith('--from='))?.split('=')[1] || 1);
  const toArg = Number(args.find((a) => a.startsWith('--to='))?.split('=')[1] || PRESETS.length);
  const skipBuild = args.includes('--skip-build');
  const rootDir = process.cwd();

  const sharedNm = ensureSharedNodeModules(rootDir);
  const qcStatusPath = path.join(rootDir, 'qc-status.json');
  const qcStatus: Record<string, { buildPassed: boolean; testsPassed: boolean; statusLabel: string }> =
    fs.existsSync(qcStatusPath)
      ? JSON.parse(fs.readFileSync(qcStatusPath, 'utf8'))
      : {};

  const concurrency = Number(args.find((a) => a.startsWith('--concurrency='))?.split('=')[1] || 2);
  const onlyArg = args.find((a) => a.startsWith('--only='))?.split('=')[1];
  const onlySet = onlyArg ? new Set(onlyArg.split(',').map((s) => s.trim())) : null;
  const browser = await chromium.launch({ headless: true, channel: 'msedge' });
  const slice = onlySet
    ? PRESETS.filter((p) => onlySet.has(p.presetId))
    : PRESETS.filter((p) => p.serial >= fromArg && p.serial <= toArg);

  const force = args.includes('--force');
  let cursor = 0;
  try {
    async function worker(workerId: number) {
      while (cursor < slice.length) {
        const idx = cursor++;
        const p = slice[idx];
        if (!force && qcStatus[p.presetId]?.testsPassed) {
          console.log(`[${p.serial}/${PRESETS.length}] ${p.presetId} -> already passed (cached)`);
          continue;
        }
        const port = 4100 + workerId;
        const report = await verifyOnePreset(p, rootDir, sharedNm, browser, port, skipBuild);
        qcStatus[p.presetId] = {
          buildPassed: report.buildPassed,
          testsPassed: report.testsPassed,
          statusLabel: report.statusLabel,
        };
        fs.writeFileSync(qcStatusPath, JSON.stringify(qcStatus, null, 2));
        console.log(
          `[${p.serial}/${PRESETS.length}] ${p.presetId} -> build=${report.buildPassed} qc=${report.testsPassed} (${report.statusLabel})`
        );
      }
    }
    await Promise.all(Array.from({ length: concurrency }, (_, w) => worker(w)));
  } finally {
    await browser.close();
  }

  buildInventory(rootDir);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
