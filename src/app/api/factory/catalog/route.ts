import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { CATEGORIES } from '@/registry/categories';
import { PRESETS } from '@/registry/presets';
import type { PresetImageManifest } from '@/registry/types';

export const dynamic = 'force-dynamic';

function readJson<T>(filePath: string): T | null {
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
  } catch {
    return null;
  }
}

export async function GET() {
  const rootDir = process.cwd();
  const publishStatus =
    readJson<Record<string, { url: string; status: string; commit?: string; branch?: string }>>(
      path.join(rootDir, 'publish-status.json')
    ) || {};
  const qcStatus =
    readJson<Record<string, { buildPassed: boolean; testsPassed: boolean; statusLabel: string }>>(
      path.join(rootDir, 'qc-status.json')
    ) || {};

  const presetSummaries = PRESETS.map((p) => {
    const manifest = readJson<PresetImageManifest>(path.join(rootDir, p.manifestPath));
    const hasDesktopShot = fs.existsSync(path.join(rootDir, p.screenshotPaths.desktopHome));
    const hasMobileShot = fs.existsSync(path.join(rootDir, p.screenshotPaths.mobileHome));
    const hero = manifest?.images.find((i) => i.role === 'hero') || manifest?.images[0];

    return {
      ...p,
      imageCount: manifest?.images.length || 0,
      heroImageUrl: hero
        ? `/api/assets/${p.imageFolder}/${hero.relativePath}`
        : null,
      desktopScreenshotUrl: hasDesktopShot
        ? `/api/assets/${p.screenshotPaths.desktopHome}`
        : null,
      mobileScreenshotUrl: hasMobileShot
        ? `/api/assets/${p.screenshotPaths.mobileHome}`
        : null,
      publishInfo: publishStatus[p.repoName] || null,
      qcInfo: qcStatus[p.presetId] || null,
    };
  });

  return NextResponse.json({
    totalCategories: CATEGORIES.length,
    totalPresets: PRESETS.length,
    categories: CATEGORIES,
    presets: presetSummaries,
  });
}
