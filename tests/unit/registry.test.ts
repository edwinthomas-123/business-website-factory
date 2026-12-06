import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '../../src/registry/categories';
import { PRESETS } from '../../src/registry/presets';
import { exportStandaloneWebsite } from '../../src/engine/exporter';
import { buildDefaultCustomConfig } from '../../src/engine/config-builder';

describe('Business Website Factory — 116 Categories & 232 Presets Integrity', () => {
  it('contains exactly 116 unique categories across 15 groups', () => {
    expect(CATEGORIES).toHaveLength(116);
    const ids = new Set(CATEGORIES.map((c) => c.id));
    const slugs = new Set(CATEGORIES.map((c) => c.slug));
    const groups = new Set(CATEGORIES.map((c) => c.groupId));
    expect(ids.size).toBe(116);
    expect(slugs.size).toBe(116);
    expect(groups.size).toBe(15);
  });

  it('contains exactly 232 presets (Design A and B per category) with distinct designs & unique repos', () => {
    expect(PRESETS).toHaveLength(232);
    const presetIds = new Set(PRESETS.map((p) => p.presetId));
    const repoNames = new Set(PRESETS.map((p) => p.repoName));
    const imageFolders = new Set(PRESETS.map((p) => p.imageFolder));
    const webFolders = new Set(PRESETS.map((p) => p.websiteFolder));

    expect(presetIds.size).toBe(232);
    expect(repoNames.size).toBe(232);
    expect(imageFolders.size).toBe(232);
    expect(webFolders.size).toBe(232);

    for (const cat of CATEGORIES) {
      const a = PRESETS.find((p) => p.categoryId === cat.id && p.design === 'A');
      const b = PRESETS.find((p) => p.categoryId === cat.id && p.design === 'B');
      expect(a).toBeTruthy();
      expect(b).toBeTruthy();
      expect(a!.layoutArchetype).not.toBe(b!.layoutArchetype);
      expect(a!.typography.displayFont).not.toBe(b!.typography.displayFont);
      expect(a!.palette.primary).not.toBe(b!.palette.primary);
    }
  });

  it('exports independent customer projects without cross-project mutation', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'factory-export-'));
    const cfg1 = { ...buildDefaultCustomConfig('001-a'), businessName: 'Spice Villa A' };
    const cfg2 = { ...buildDefaultCustomConfig('001-a'), businessName: 'Ocean Grill B' };

    const dir1 = path.join(tmp, 'spice-villa-a');
    const dir2 = path.join(tmp, 'ocean-grill-b');

    exportStandaloneWebsite({ presetId: '001-a', targetDir: dir1, repoName: 'spice-villa-a', customConfig: cfg1 });
    exportStandaloneWebsite({ presetId: '001-a', targetDir: dir2, repoName: 'ocean-grill-b', customConfig: cfg2 });

    const s1 = JSON.parse(fs.readFileSync(path.join(dir1, 'src/data/site.config.json'), 'utf8'));
    const s2 = JSON.parse(fs.readFileSync(path.join(dir2, 'src/data/site.config.json'), 'utf8'));

    expect(s1.businessName).toBe('Spice Villa A');
    expect(s2.businessName).toBe('Ocean Grill B');
    expect(fs.existsSync(path.join(dir1, 'package.json'))).toBe(true);
    expect(fs.existsSync(path.join(dir2, 'README.md'))).toBe(true);
  });
});
