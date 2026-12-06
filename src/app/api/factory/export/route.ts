import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import JSZip from 'jszip';
import { NextRequest, NextResponse } from 'next/server';
import { exportStandaloneWebsite } from '@/engine/exporter';
import { getPresetById } from '@/registry/presets';
import type { BusinessCustomConfig } from '@/registry/types';
import { publishRepoDirectory } from '@/lib/github-publisher';

function addDirToZip(zip: JSZip, dirPath: string, zipPrefix: string = '') {
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.next' || entry.name === '.git') continue;
    const full = path.join(dirPath, entry.name);
    const rel = zipPrefix ? `${zipPrefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      addDirToZip(zip, full, rel);
    } else {
      zip.file(rel, fs.readFileSync(full));
    }
  }
}

function resolveToken(): string | null {
  if (process.env.GITHUB_TOKEN?.trim()) return process.env.GITHUB_TOKEN.trim();
  try {
    const filled = execSync('git credential fill', {
      input: 'protocol=https\nhost=github.com\n\n',
      encoding: 'utf8',
    });
    const line = filled.split(/\r?\n/).find((l) => l.startsWith('password='));
    return line ? line.slice('password='.length).trim() : null;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const presetId = String(body.presetId || '');
    const customConfig = body.customConfig as BusinessCustomConfig | undefined;
    const mode = body.mode === 'zip' ? 'zip' : body.mode === 'github' ? 'github' : 'disk';

    const preset = getPresetById(presetId);
    if (!preset) {
      return NextResponse.json({ error: 'Invalid presetId' }, { status: 400 });
    }

    const rawName = String(
      body.repoName ||
        (customConfig?.businessName
          ? customConfig.businessName
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)/g, '') + '-website'
          : preset.repoName)
    );
    const safeRepoName = rawName.replace(/[^a-z0-9-]/gi, '-').replace(/--+/g, '-');

    const rootDir = process.cwd();
    const exportDir = path.join(rootDir, 'exports', safeRepoName);

    const exported = exportStandaloneWebsite({
      presetId,
      targetDir: exportDir,
      repoName: safeRepoName,
      customConfig,
      rootDir,
    });

    if (mode === 'zip') {
      const zip = new JSZip();
      addDirToZip(zip, exportDir);
      const buf = await zip.generateAsync({ type: 'nodebuffer' });
      return new NextResponse(new Uint8Array(buf), {
        status: 200,
        headers: {
          'Content-Type': 'application/zip',
          'Content-Disposition': `attachment; filename="${safeRepoName}.zip"`,
        },
      });
    }

    if (mode === 'github') {
      const token = resolveToken();
      if (!token) {
        return NextResponse.json({
          exportedPath: exported.targetDir,
          repoName: safeRepoName,
          status: 'pending',
          message:
            'Independent local repository prepared at exports/' +
            safeRepoName +
            '. Configure GITHUB_TOKEN or git credential manager to push.',
        });
      }

      const pub = await publishRepoDirectory(
        exportDir,
        safeRepoName,
        `${exported.siteConfig.businessName} — Independent Website (${preset.categoryName})`,
        token
      );

      // Record in publish-status.json without mutating other customer sites
      const statusPath = path.join(rootDir, 'publish-status.json');
      const map = fs.existsSync(statusPath)
        ? JSON.parse(fs.readFileSync(statusPath, 'utf8'))
        : {};
      map[safeRepoName] = pub;
      fs.writeFileSync(statusPath, JSON.stringify(map, null, 2));

      return NextResponse.json({
        exportedPath: exported.targetDir,
        ...pub,
      });
    }

    return NextResponse.json({
      exportedPath: exported.targetDir,
      repoName: safeRepoName,
      status: 'exported-locally',
    });
  } catch (err: unknown) {
    console.error('Export error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Export failed' },
      { status: 500 }
    );
  }
}
