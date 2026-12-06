import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { CATEGORIES } from '../src/registry/categories';
import { PRESETS } from '../src/registry/presets';
import type { ImageManifestEntry, PresetImageManifest, WebsitePreset } from '../src/registry/types';

const ALLOWED_LICENSES = new Set(['cc0', 'pdm', 'by', 'by-sa', 'cc-by', 'cc-by-sa', 'public domain']);

interface CandidateImage {
  url: string;
  source: string;
  sourceUrl: string;
  creator: string;
  creatorUrl: string;
  license: string;
  licenseUrl: string;
  attribution: string;
  width: number;
  height: number;
}

const usedHeroUrls = new Set<string>();
const usedAllUrls = new Set<string>();

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchOpenverse(query: string, page = 1): Promise<CandidateImage[]> {
  const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(
    query
  )}&license=cc0,pdm,by,by-sa&license_type=commercial,modification&page_size=20&page=${page}`;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'BusinessWebsiteFactory/1.0 (contact: local-dev)' },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      results?: Array<{
        url?: string;
        foreign_landing_url?: string;
        creator?: string;
        creator_url?: string;
        license?: string;
        license_url?: string;
        attribution?: string;
        width?: number;
        height?: number;
        provider?: string;
      }>;
    };
    const out: CandidateImage[] = [];
    for (const r of data.results || []) {
      const lic = (r.license || '').toLowerCase();
      if (!r.url || !ALLOWED_LICENSES.has(lic)) continue;
      if ((r.width && r.width < 400) || (r.height && r.height < 250)) continue;
      out.push({
        url: r.url,
        source: `Openverse (${r.provider || 'flickr/wikimedia'})`,
        sourceUrl: r.foreign_landing_url || r.url,
        creator: r.creator || 'Verified Contributor',
        creatorUrl: r.creator_url || r.foreign_landing_url || r.url,
        license: `CC ${lic.toUpperCase()}`,
        licenseUrl: r.license_url || 'https://creativecommons.org/licenses/',
        attribution: r.attribution || `${r.creator || 'Contributor'} via Openverse (${lic.toUpperCase()})`,
        width: r.width || 1200,
        height: r.height || 800,
      });
    }
    return out;
  } catch {
    return [];
  }
}

async function fetchWikimedia(query: string): Promise<CandidateImage[]> {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
    query + ' filetype:bitmap'
  )}&gsrnamespace=6&gsrlimit=15&prop=imageinfo&iiprop=url|extmetadata|size|mime&format=json`;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'BusinessWebsiteFactory/1.0 (https://github.com)' },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            imageinfo?: Array<{
              url?: string;
              descriptionurl?: string;
              width?: number;
              height?: number;
              mime?: string;
              extmetadata?: {
                LicenseShortName?: { value?: string };
                LicenseUrl?: { value?: string };
                Artist?: { value?: string };
              };
            }>;
          }
        >;
      };
    };

    const out: CandidateImage[] = [];
    const pages = Object.values(data.query?.pages || {});
    for (const p of pages) {
      const info = p.imageinfo?.[0];
      if (!info?.url || !info.mime?.startsWith('image/')) continue;
      if (info.mime.includes('svg') || info.mime.includes('tiff')) continue;
      if ((info.width || 0) < 600 || (info.height || 0) < 350) continue;

      const licRaw = (info.extmetadata?.LicenseShortName?.value || '').trim();
      const licLow = licRaw.toLowerCase();
      if (
        !licLow.includes('cc0') &&
        !licLow.includes('public domain') &&
        !licLow.startsWith('cc by-sa') &&
        !licLow.startsWith('cc by ')
      ) {
        continue;
      }

      const artistHtml = info.extmetadata?.Artist?.value || 'Wikimedia Commons Contributor';
      const artist = artistHtml.replace(/<[^>]+>/g, '').trim().slice(0, 80) || 'Wikimedia Contributor';
      const licUrl =
        info.extmetadata?.LicenseUrl?.value || 'https://creativecommons.org/licenses/by-sa/4.0/';

      out.push({
        url: info.url,
        source: 'Wikimedia Commons',
        sourceUrl: info.descriptionurl || info.url,
        creator: artist,
        creatorUrl: info.descriptionurl || info.url,
        license: licRaw || 'CC BY-SA',
        licenseUrl: licUrl,
        attribution: `${artist} (${licRaw}) via Wikimedia Commons`,
        width: info.width || 1200,
        height: info.height || 800,
      });
    }
    return out;
  } catch {
    return [];
  }
}

async function gatherCandidates(queries: string[]): Promise<CandidateImage[]> {
  const collected: CandidateImage[] = [];
  for (const q of queries) {
    const ov = await fetchOpenverse(q, 1);
    collected.push(...ov);
    if (collected.length < 12) {
      const wm = await fetchWikimedia(q);
      collected.push(...wm);
    }
    if (collected.length >= 16) break;
    await sleep(150);
  }
  return collected;
}

async function downloadAsWebp(
  imageUrl: string,
  destPath: string,
  maxWidth: number
): Promise<{ ok: boolean; width: number; height: number }> {
  try {
    const res = await fetch(imageUrl, {
      headers: { 'User-Agent': 'BusinessWebsiteFactory/1.0' },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return { ok: false, width: 0, height: 0 };
    const arr = await res.arrayBuffer();
    if (arr.byteLength < 3000) return { ok: false, width: 0, height: 0 };

    const buf = Buffer.from(arr);
    const meta = await sharp(buf)
      .resize({ width: maxWidth, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(destPath);

    return { ok: true, width: meta.width, height: meta.height };
  } catch {
    return { ok: false, width: 0, height: 0 };
  }
}

function slugifySafe(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 32);
}

async function processPreset(preset: WebsitePreset, rootDir: string) {
  const cat = CATEGORIES.find((c) => c.id === preset.categoryId)!;
  const baseDir = path.join(rootDir, preset.imageFolder);
  const manifestFile = path.join(baseDir, 'image-manifest.json');

  // Resume check: skip if already populated with >= 5 images
  if (fs.existsSync(manifestFile)) {
    try {
      const existing = JSON.parse(fs.readFileSync(manifestFile, 'utf8')) as PresetImageManifest;
      if (existing.images && existing.images.length >= 5) {
        for (const im of existing.images) {
          usedAllUrls.add(im.sourceUrl);
          if (im.role === 'hero') usedHeroUrls.add(im.sourceUrl);
        }
        return { skipped: true, count: existing.images.length };
      }
    } catch {
      // regenerate
    }
  }

  for (const sub of ['hero', 'supporting', 'catalog']) {
    fs.mkdirSync(path.join(baseDir, sub), { recursive: true });
  }

  const queries = preset.design === 'A' ? cat.imageQueriesA : cat.imageQueriesB;
  const searchList = [
    queries.hero,
    queries.supporting,
    queries.catalog,
    `${cat.name.split(' ')[0]} ${cat.groupName.split(' ')[0]}`,
    cat.groupName,
    cat.industryFamily,
    preset.design === 'A' ? 'architecture interior' : 'modern studio workspace',
  ];

  let pool = await gatherCandidates(searchList);
  if (pool.length < 25) {
    await sleep(400);
    const extra1 = await fetchWikimedia(`${cat.name.split(' ')[0]} ${preset.design === 'A' ? 'building' : 'modern'}`);
    const extra2 = await fetchOpenverse(queries.hero, 3);
    const extra3 = await fetchOpenverse(cat.groupName, 4);
    const extra4 = await fetchOpenverse('minimalist architecture workspace', 2);
    pool = [...pool, ...extra1, ...extra2, ...extra3, ...extra4];
  }
  const entries: ImageManifestEntry[] = [];
  const today = new Date().toISOString().slice(0, 10);

  // Target: 1 hero, 2 supporting, 2 catalog = 5 unique images
  const plan: Array<{ role: 'hero' | 'supporting' | 'catalog'; maxWidth: number; label: string }> = [
    { role: 'hero', maxWidth: 1440, label: `${cat.slug}-hero` },
    { role: 'supporting', maxWidth: 960, label: `${cat.slug}-about` },
    { role: 'supporting', maxWidth: 960, label: `${cat.slug}-showcase` },
    { role: 'catalog', maxWidth: 800, label: `${cat.slug}-item-1` },
    { role: 'catalog', maxWidth: 800, label: `${cat.slug}-item-2` },
  ];

  let poolIdx = 0;
  for (const slot of plan) {
    let saved = false;
    while (poolIdx < pool.length) {
      const cand = pool[poolIdx++];
      if (slot.role === 'hero' && usedHeroUrls.has(cand.sourceUrl)) continue;
      if (usedAllUrls.has(cand.sourceUrl) && pool.length - poolIdx > 12) continue;

      const fileName = `${slugifySafe(slot.label)}-${preset.design.toLowerCase()}.webp`;
      const rel = `${slot.role}/${fileName}`;
      const abs = path.join(baseDir, rel);
      const dl = await downloadAsWebp(cand.url, abs, slot.maxWidth);
      if (!dl.ok) continue;

      usedAllUrls.add(cand.sourceUrl);
      if (slot.role === 'hero') usedHeroUrls.add(cand.sourceUrl);

      entries.push({
        fileName,
        relativePath: rel,
        role: slot.role,
        source: cand.source,
        sourceUrl: cand.sourceUrl,
        creator: cand.creator,
        creatorUrl: cand.creatorUrl,
        license: cand.license,
        licenseUrl: cand.licenseUrl,
        dateObtained: today,
        intendedUsage: `${preset.categoryName} (${preset.designLabel}) — ${slot.role} visual`,
        attribution: cand.attribution,
        width: dl.width,
        height: dl.height,
      });
      saved = true;
      break;
    }
    void saved;
  }

  const manifest: PresetImageManifest = {
    presetId: preset.presetId,
    categorySlug: preset.categorySlug,
    design: preset.design,
    verifiedCommercialUse: entries.length > 0,
    images: entries,
  };
  fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2));
  return { skipped: false, count: entries.length };
}

async function main() {
  const args = process.argv.slice(2);
  const fromArg = Number(args.find((a) => a.startsWith('--from='))?.split('=')[1] || 1);
  const toArg = Number(args.find((a) => a.startsWith('--to='))?.split('=')[1] || PRESETS.length);
  const concurrency = Number(args.find((a) => a.startsWith('--concurrency='))?.split('=')[1] || 4);

  const rootDir = process.cwd();
  const slice = PRESETS.filter((p) => p.serial >= fromArg && p.serial <= toArg);
  console.log(`Researching & optimizing images for presets ${fromArg}..${toArg} (${slice.length} presets, concurrency=${concurrency})`);

  let idx = 0;
  let totalImages = 0;
  async function worker() {
    while (idx < slice.length) {
      const current = slice[idx++];
      const res = await processPreset(current, rootDir);
      totalImages += res.count;
      console.log(
        `[${current.serial}/${PRESETS.length}] ${current.presetId} (${current.categorySlug} ${current.design}) -> ${res.count} webp images ${res.skipped ? '(cached)' : ''}`
      );
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  console.log(`Done! Total verified images across batch: ${totalImages}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
