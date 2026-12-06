import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { NextRequest, NextResponse } from 'next/server';
import { getPresetById } from '@/registry/presets';
import { exportStandaloneWebsite } from '@/engine/exporter';

export const dynamic = 'force-dynamic';

function collectFiles(dir: string, prefix = '') {
  const textFiles: Record<string, string> = {};
  const binaryFilesBase64: Record<string, string> = {};
  const textExts = new Set(['.ts', '.tsx', '.js', '.mjs', '.json', '.css', '.md', '.txt', '.svg', '.example']);

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.next' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      const sub = collectFiles(full, rel);
      Object.assign(textFiles, sub.textFiles);
      Object.assign(binaryFilesBase64, sub.binaryFilesBase64);
    } else {
      const ext = path.extname(entry.name).toLowerCase();
      if (textExts.has(ext) || entry.name.startsWith('.')) {
        textFiles[rel] = fs.readFileSync(full, 'utf8');
      } else {
        binaryFilesBase64[rel] = fs.readFileSync(full).toString('base64');
      }
    }
  }
  return { textFiles, binaryFilesBase64 };
}

function addDirToZip(zip: JSZip, dir: string, prefix = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.next' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      addDirToZip(zip, full, rel);
    } else {
      zip.file(rel, fs.readFileSync(full));
    }
  }
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ presetId: string }> }
) {
  const { presetId } = await context.params;
  const preset = getPresetById(presetId);
  if (!preset) {
    return NextResponse.json({ error: 'Preset not found' }, { status: 404 });
  }

  const rootDir = process.cwd();
  const presetDir = path.join(rootDir, preset.websiteFolder);
  if (!fs.existsSync(path.join(presetDir, 'package.json'))) {
    exportStandaloneWebsite({
      presetId: preset.presetId,
      targetDir: presetDir,
      repoName: preset.repoName,
      rootDir,
    });
  }

  const format = req.nextUrl.searchParams.get('format') || 'json';
  if (format === 'zip') {
    const zip = new JSZip();
    addDirToZip(zip, presetDir);
    const buf = await zip.generateAsync({ type: 'nodebuffer' });
    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${preset.repoName}.zip"`,
      },
    });
  }

  const { textFiles, binaryFilesBase64 } = collectFiles(presetDir);
  return NextResponse.json({
    presetId: preset.presetId,
    presetName: preset.presetName,
    categoryName: preset.categoryName,
    repoUrl: preset.repoUrl,
    tigedCommand: `npx tiged edwinthomas-123/business-website-factory/${preset.websiteFolder} my-business-site`,
    textFiles,
    binaryFilesBase64,
  });
}
