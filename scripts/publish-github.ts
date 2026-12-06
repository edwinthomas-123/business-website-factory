import fs from 'node:fs';
import path from 'node:path';
import { PRESETS } from '../src/registry/presets';
import {
  getGitHubToken,
  publishRepoDirectory,
  type PublishRecord,
} from '../src/lib/github-publisher';
import { buildInventory } from './build-index';

async function main() {
  const args = process.argv.slice(2);
  const includeMaster = args.includes('--master');
  const fromArg = Number(args.find((a) => a.startsWith('--from='))?.split('=')[1] || 1);
  const toArg = Number(args.find((a) => a.startsWith('--to='))?.split('=')[1] || PRESETS.length);
  const delayMs = Number(args.find((a) => a.startsWith('--delay='))?.split('=')[1] || 2000);

  const rootDir = process.cwd();
  const token = getGitHubToken();
  const statusPath = path.join(rootDir, 'publish-status.json');
  const statusMap: Record<string, PublishRecord> = fs.existsSync(statusPath)
    ? JSON.parse(fs.readFileSync(statusPath, 'utf8'))
    : {};

  if (includeMaster) {
    console.log('Publishing master repository: business-website-factory ...');
    const masterRec = await publishRepoDirectory(
      rootDir,
      'business-website-factory',
      'Master Business Website Factory — 116 Business Categories, 232 Design Presets, Image Pipeline & Exporter',
      token
    );
    statusMap['business-website-factory'] = masterRec;
    fs.writeFileSync(statusPath, JSON.stringify(statusMap, null, 2));
    console.log(`Master repo: ${masterRec.status} -> ${masterRec.url}`);
  }

  if (!args.includes('--master-only')) {
    const slice = PRESETS.filter((p) => p.serial >= fromArg && p.serial <= toArg);
    for (const p of slice) {
      if (statusMap[p.repoName]?.status === 'published' && !args.includes('--force')) {
        continue;
      }
      const presetDir = path.join(rootDir, p.websiteFolder);
      if (!fs.existsSync(presetDir)) continue;

      const rec = await publishRepoDirectory(
        presetDir,
        p.repoName,
        `${p.presetName} — Independent Next.js Website (${p.categoryName})`,
        token
      );
      statusMap[p.repoName] = rec;
      fs.writeFileSync(statusPath, JSON.stringify(statusMap, null, 2));
      console.log(`[${p.serial}/${PRESETS.length}] ${p.repoName} -> ${rec.status} (${rec.url})`);

      if (rec.status === 'pending' && rec.note?.includes('rate limit')) {
        console.warn('GitHub rate limit hit; stopping preset batch cleanly so progress is saved.');
        break;
      }
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }

  buildInventory(rootDir);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
