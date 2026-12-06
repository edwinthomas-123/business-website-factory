import path from 'node:path';
import { PRESETS } from '../src/registry/presets';
import { exportStandaloneWebsite } from '../src/engine/exporter';

async function main() {
  const args = process.argv.slice(2);
  const fromArg = Number(args.find((a) => a.startsWith('--from='))?.split('=')[1] || 1);
  const toArg = Number(args.find((a) => a.startsWith('--to='))?.split('=')[1] || PRESETS.length);
  const rootDir = process.cwd();

  const slice = PRESETS.filter((p) => p.serial >= fromArg && p.serial <= toArg);
  console.log(`Generating ${slice.length} standalone preset projects (${fromArg}..${toArg})...`);

  for (const preset of slice) {
    const targetDir = path.join(rootDir, preset.websiteFolder);
    exportStandaloneWebsite({
      presetId: preset.presetId,
      targetDir,
      repoName: preset.repoName,
      rootDir,
    });
  }

  console.log(`Generated ${slice.length} standalone Next.js preset repositories under presets/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
