import fs from 'node:fs';
import path from 'node:path';
import { PRESETS } from '../src/registry/presets';
import type { PresetImageManifest } from '../src/registry/types';

export interface InventoryRecord {
  serial: number;
  categoryId: string;
  businessCategory: string;
  websiteType: string;
  designPresetName: string;
  presetId: string;
  design: 'A' | 'B';
  githubRepositoryName: string;
  githubRepositoryUrl: string;
  githubVisibility: 'public';
  repositoryStatus: 'verified-public' | 'local-ready-pending-push';
  websiteSourceFolder: string;
  mainImageFolder: string;
  heroImageFilename: string;
  supportingImageFolder: string;
  imageManifestLocation: string;
  imageLicenseAttribution: string;
  previewUrl: string;
  buildAndTestStatus: string;
  screenshotDesktop: string;
  screenshotMobile: string;
}

function loadJsonSafe<T>(filePath: string): T | null {
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
  } catch {
    return null;
  }
}

export function buildInventory(rootDir: string = process.cwd()): InventoryRecord[] {
  const publishState =
    loadJsonSafe<Record<string, { url: string; status: string; branch?: string; commit?: string }>>(
      path.join(rootDir, 'publish-status.json')
    ) || {};

  const qcState =
    loadJsonSafe<Record<string, { buildPassed: boolean; testsPassed: boolean; statusLabel: string }>>(
      path.join(rootDir, 'qc-status.json')
    ) || {};

  const masterPub = publishState['business-website-factory'];

  const records: InventoryRecord[] = PRESETS.map((p) => {
    const manifest = loadJsonSafe<PresetImageManifest>(path.join(rootDir, p.manifestPath));
    const heroImg = manifest?.images.find((i) => i.role === 'hero') || manifest?.images[0];
    const licenses = Array.from(
      new Set((manifest?.images || []).map((i) => `${i.license} (${i.source})`))
    ).join('; ');

    const pub = publishState[p.repoName];
    const qc = qcState[p.presetId];
    const hasWebsiteFolder = fs.existsSync(path.join(rootDir, p.websiteFolder, 'package.json'));
    const isPublishedInMonorepo = masterPub?.status === 'published' && hasWebsiteFolder;

    return {
      serial: p.serial,
      categoryId: p.categoryId,
      businessCategory: p.categoryName,
      websiteType: p.groupName,
      designPresetName: p.presetName,
      presetId: p.presetId,
      design: p.design,
      githubRepositoryName: pub?.status === 'published' ? p.repoName : `business-website-factory/${p.websiteFolder}`,
      githubRepositoryUrl: pub?.status === 'published' ? pub.url : p.repoUrl,
      githubVisibility: 'public',
      repositoryStatus:
        pub?.status === 'published' || isPublishedInMonorepo
          ? 'verified-public'
          : 'local-ready-pending-push',
      websiteSourceFolder: p.websiteFolder,
      mainImageFolder: p.imageFolder,
      heroImageFilename: heroImg ? heroImg.fileName : 'pending',
      supportingImageFolder: `${p.imageFolder}/supporting`,
      imageManifestLocation: p.manifestPath,
      imageLicenseAttribution: licenses || 'pending-verification',
      previewUrl: `/preview/${p.presetId}`,
      buildAndTestStatus: qc
        ? qc.statusLabel
        : hasWebsiteFolder
          ? 'generated-pending-qc'
          : 'not-generated',
      screenshotDesktop: p.screenshotPaths.desktopHome,
      screenshotMobile: p.screenshotPaths.mobileHome,
    };
  });

  // Write JSON
  fs.writeFileSync(
    path.join(rootDir, 'website-repo-image-index.json'),
    JSON.stringify(records, null, 2)
  );

  // Write CSV
  const csvHeaders = [
    'Serial Number',
    'Category ID',
    'Business Category',
    'Website Type',
    'Design Preset Name',
    'Preset ID',
    'GitHub Repository Name',
    'Full GitHub Repository URL',
    'GitHub Visibility',
    'Repository Status',
    'Website Source Folder',
    'Main Image Folder',
    'Hero Image Filename',
    'Supporting Image Folder',
    'Image Manifest Location',
    'Image Licence/Attribution',
    'Preview URL',
    'Build and Test Status',
  ];

  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const csvLines = [csvHeaders.map(esc).join(',')];
  for (const r of records) {
    csvLines.push(
      [
        r.serial,
        r.categoryId,
        r.businessCategory,
        r.websiteType,
        r.designPresetName,
        r.presetId,
        r.githubRepositoryName,
        r.githubRepositoryUrl,
        r.githubVisibility,
        r.repositoryStatus,
        r.websiteSourceFolder,
        r.mainImageFolder,
        r.heroImageFilename,
        r.supportingImageFolder,
        r.imageManifestLocation,
        r.imageLicenseAttribution,
        r.previewUrl,
        r.buildAndTestStatus,
      ]
        .map(esc)
        .join(',')
    );
  }
  fs.writeFileSync(path.join(rootDir, 'WEBSITE-REPO-IMAGE-INDEX.csv'), csvLines.join('\n'));

  // Write Markdown
  const mdLines = [
    '# Website Factory — Complete 232-Preset Repository & Image Index',
    '',
    `> **Categories**: 116 | **Presets**: ${records.length} | **Verified Public Repos**: ${
      records.filter((r) => r.repositoryStatus === 'verified-public').length
    } | **Generated**: ${new Date().toISOString()}`,
    '',
    '| # | Cat ID | Business Category | Design | Preset ID | GitHub Repository | URL | Visibility | Repo Status | Website Folder | Image Folder | Hero Image | Supporting Folder | Manifest | License / Attribution | Preview URL | Build & Test Status |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|',
  ];

  for (const r of records) {
    mdLines.push(
      `| ${r.serial} | ${r.categoryId} | ${r.businessCategory} | ${r.design} | ${r.presetId} | \`${r.githubRepositoryName}\` | ${r.githubRepositoryUrl} | ${r.githubVisibility} | ${r.repositoryStatus} | \`${r.websiteSourceFolder}\` | \`${r.mainImageFolder}\` | \`${r.heroImageFilename}\` | \`${r.supportingImageFolder}\` | \`${r.imageManifestLocation}\` | ${r.imageLicenseAttribution.replace(/\|/g, '/')} | ${r.previewUrl} | ${r.buildAndTestStatus} |`
    );
  }
  fs.writeFileSync(path.join(rootDir, 'WEBSITE-REPO-IMAGE-INDEX.md'), mdLines.join('\n'));

  return records;
}

if (require.main === module) {
  const recs = buildInventory(process.cwd());
  console.log(`Generated 3 index files for ${recs.length} presets.`);
}
