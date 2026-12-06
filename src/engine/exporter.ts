import fs from 'node:fs';
import path from 'node:path';
import { getPresetById } from '@/registry/presets';
import type { BusinessCustomConfig } from '@/registry/types';
import {
  buildDefaultCustomConfig,
  compileStandaloneConfig,
  loadPresetImagesFromDisk,
} from './config-builder';

function copyDirRecursive(src: string, dest: string) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function googleFontsHref(displayFont: string, bodyFont: string): string {
  const f1 = encodeURIComponent(displayFont) + ':wght@500;600;700;800';
  const f2 = encodeURIComponent(bodyFont) + ':wght@400;500;600;700';
  return `https://fonts.googleapis.com/css2?family=${f1}&family=${f2}&display=swap`;
}

export interface ExportWebsiteOptions {
  presetId: string;
  targetDir: string;
  repoName: string;
  customConfig?: BusinessCustomConfig;
  rootDir?: string;
}

export function exportStandaloneWebsite(options: ExportWebsiteOptions) {
  const rootDir = options.rootDir || process.cwd();
  const preset = getPresetById(options.presetId);
  if (!preset) throw new Error(`Preset ${options.presetId} not found`);

  const custom = options.customConfig || buildDefaultCustomConfig(preset.presetId);
  const siteConfig = compileStandaloneConfig(custom, rootDir, 'standalone-public');
  const { manifest } = loadPresetImagesFromDisk(preset.presetId, rootDir, 'standalone-public');

  const out = options.targetDir;
  fs.mkdirSync(out, { recursive: true });
  fs.mkdirSync(path.join(out, 'src', 'app', 'about'), { recursive: true });
  fs.mkdirSync(path.join(out, 'src', 'app', 'catalog'), { recursive: true });
  fs.mkdirSync(path.join(out, 'src', 'app', 'contact'), { recursive: true });
  fs.mkdirSync(path.join(out, 'src', 'components'), { recursive: true });
  fs.mkdirSync(path.join(out, 'src', 'data'), { recursive: true });
  fs.mkdirSync(path.join(out, 'public', 'images'), { recursive: true });
  fs.mkdirSync(path.join(out, 'assets', 'images'), { recursive: true });
  fs.mkdirSync(path.join(out, 'screenshots'), { recursive: true });

  // 1. Copy standalone images into public/images and assets/images
  const srcImageDir = path.join(rootDir, preset.imageFolder);
  if (fs.existsSync(srcImageDir)) {
    copyDirRecursive(srcImageDir, path.join(out, 'public', 'images'));
    copyDirRecursive(srcImageDir, path.join(out, 'assets', 'images'));
  }

  // 2. Write site.config.json
  fs.writeFileSync(
    path.join(out, 'src', 'data', 'site.config.json'),
    JSON.stringify(siteConfig, null, 2)
  );

  // 3. Copy standalone React UI components from factory
  const siteCompDir = path.join(rootDir, 'src', 'components', 'site');
  for (const fname of ['site-types.ts', 'IndustryWidgets.tsx', 'PresetSite.tsx']) {
    fs.copyFileSync(
      path.join(siteCompDir, fname),
      path.join(out, 'src', 'components', fname)
    );
  }

  // 4. Write package.json, tsconfig, next.config, postcss, globals.css
  const pkg = {
    name: options.repoName,
    version: '1.0.0',
    private: true,
    description: `${siteConfig.businessName} — ${preset.presetName}`,
    scripts: {
      dev: 'next dev',
      build: 'next build',
      start: 'next start',
      lint: 'next lint',
    },
    dependencies: {
      'lucide-react': '^0.475.0',
      next: '^15.2.4',
      react: '^19.0.0',
      'react-dom': '^19.0.0',
    },
    devDependencies: {
      '@tailwindcss/postcss': '^4.0.14',
      '@types/node': '^22.13.10',
      '@types/react': '^19.0.10',
      '@types/react-dom': '^19.0.4',
      postcss: '^8.5.3',
      tailwindcss: '^4.0.14',
      typescript: '^5.8.2',
    },
  };
  fs.writeFileSync(path.join(out, 'package.json'), JSON.stringify(pkg, null, 2));

  fs.writeFileSync(
    path.join(out, 'tsconfig.json'),
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          lib: ['dom', 'dom.iterable', 'esnext'],
          allowJs: true,
          skipLibCheck: true,
          strict: true,
          noEmit: true,
          esModuleInterop: true,
          module: 'esnext',
          moduleResolution: 'bundler',
          resolveJsonModule: true,
          isolatedModules: true,
          jsx: 'preserve',
          incremental: true,
          plugins: [{ name: 'next' }],
          paths: { '@/*': ['./src/*'] },
        },
        include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts'],
        exclude: ['node_modules'],
      },
      null,
      2
    )
  );

  fs.writeFileSync(
    path.join(out, 'next.config.ts'),
    `import type { NextConfig } from 'next';\nconst nextConfig: NextConfig = { images: { unoptimized: true } };\nexport default nextConfig;\n`
  );

  fs.writeFileSync(
    path.join(out, 'postcss.config.mjs'),
    `const config = { plugins: { '@tailwindcss/postcss': {} } };\nexport default config;\n`
  );

  fs.writeFileSync(
    path.join(out, 'src', 'app', 'globals.css'),
    `@import "tailwindcss";\nhtml { scroll-behavior: smooth; }\nbody { margin: 0; -webkit-font-smoothing: antialiased; }\n`
  );

  fs.writeFileSync(
    path.join(out, 'src', 'app', 'icon.svg'),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${siteConfig.palette.primary}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold" font-size="26">${siteConfig.logoText.slice(0, 2).toUpperCase()}</text></svg>\n`
  );

  const fontHref = googleFontsHref(
    siteConfig.typography.displayFont,
    siteConfig.typography.bodyFont
  );

  fs.writeFileSync(
    path.join(out, 'src', 'app', 'layout.tsx'),
    `import type { Metadata } from 'next';
import './globals.css';
import siteConfig from '@/data/site.config.json';

export const metadata: Metadata = {
  title: '${siteConfig.businessName.replace(/'/g, "\\'")} — ${siteConfig.categoryName.replace(/'/g, "\\'")}',
  description: '${siteConfig.description.replace(/'/g, "\\'")}',
  openGraph: {
    title: '${siteConfig.businessName.replace(/'/g, "\\'")}',
    description: '${siteConfig.tagline.replace(/'/g, "\\'")}',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  void siteConfig;
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="${fontHref}" />
      </head>
      <body>{children}</body>
    </html>
  );
}
`
  );

  // Main Home Page
  fs.writeFileSync(
    path.join(out, 'src', 'app', 'page.tsx'),
    `import { PresetSite } from '@/components/PresetSite';
import type { StandaloneSiteConfig } from '@/components/site-types';
import siteConfig from '@/data/site.config.json';

export default function HomePage() {
  return <PresetSite config={siteConfig as unknown as StandaloneSiteConfig} />;
}
`
  );

  // Real inner pages (/about, /catalog, /contact) for multi-page navigation & verification
  fs.writeFileSync(
    path.join(out, 'src', 'app', 'about', 'page.tsx'),
    `import Link from 'next/link';
import siteConfig from '@/data/site.config.json';

export default function AboutPage() {
  return (
    <main className="min-h-screen px-6 py-16 max-w-4xl mx-auto space-y-6">
      <Link href="/" className="text-sm font-semibold underline" style={{ color: siteConfig.palette.primary }}>
        ← Back to {siteConfig.businessName}
      </Link>
      <h1 className="text-4xl font-bold">{siteConfig.businessName}</h1>
      <p className="text-base text-slate-600 leading-relaxed">{siteConfig.description}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
        {siteConfig.features.map((f: string) => (
          <div key={f} className="p-4 rounded-xl border bg-slate-50 text-sm font-semibold">{f}</div>
        ))}
      </div>
    </main>
  );
}
`
  );

  fs.writeFileSync(
    path.join(out, 'src', 'app', 'catalog', 'page.tsx'),
    `import Link from 'next/link';
import { IndustryCatalogSection } from '@/components/IndustryWidgets';
import type { StandaloneSiteConfig } from '@/components/site-types';
import siteConfig from '@/data/site.config.json';

export default function CatalogPage() {
  return (
    <main className="min-h-screen">
      <div className="max-w-7xl mx-auto px-6 pt-8">
        <Link href="/" className="text-sm font-semibold underline" style={{ color: siteConfig.palette.primary }}>
          ← Back to {siteConfig.businessName}
        </Link>
      </div>
      <IndustryCatalogSection config={siteConfig as unknown as StandaloneSiteConfig} />
    </main>
  );
}
`
  );

  fs.writeFileSync(
    path.join(out, 'src', 'app', 'contact', 'page.tsx'),
    `import Link from 'next/link';
import { IndustryInteractiveModule } from '@/components/IndustryWidgets';
import type { StandaloneSiteConfig } from '@/components/site-types';
import siteConfig from '@/data/site.config.json';

export default function ContactPage() {
  return (
    <main className="min-h-screen">
      <div className="max-w-7xl mx-auto px-6 pt-8">
        <Link href="/" className="text-sm font-semibold underline" style={{ color: siteConfig.palette.primary }}>
          ← Back to {siteConfig.businessName}
        </Link>
      </div>
      <IndustryInteractiveModule config={siteConfig as unknown as StandaloneSiteConfig} />
    </main>
  );
}
`
  );

  // SEO sitemap & robots
  fs.writeFileSync(
    path.join(out, 'src', 'app', 'sitemap.ts'),
    `import type { MetadataRoute } from 'next';
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://example.com';
  return ['', '/about', '/catalog', '/contact'].map((p) => ({
    url: base + p,
    lastModified: new Date(),
  }));
}
`
  );

  fs.writeFileSync(
    path.join(out, 'src', 'app', 'robots.ts'),
    `import type { MetadataRoute } from 'next';
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' } };
}
`
  );

  // .gitignore, .env.example, LICENSE, README.md
  fs.writeFileSync(
    path.join(out, '.gitignore'),
    `/node_modules\n/.next/\n/out/\n.env\n.env.local\n*.tsbuildinfo\nnext-env.d.ts\n`
  );
  fs.writeFileSync(
    path.join(out, '.env.example'),
    `NEXT_PUBLIC_SITE_URL=https://example.com\n`
  );
  fs.writeFileSync(
    path.join(out, 'LICENSE'),
    `MIT License\n\nCopyright (c) ${new Date().getFullYear()} ${siteConfig.businessName}\n\nPermission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction.\n`
  );

  const imgAttributionRows = (manifest?.images || [])
    .map((im) => `| ${im.fileName} | ${im.role} | ${im.source} | ${im.creator} | ${im.license} |`)
    .join('\n');

  fs.writeFileSync(
    path.join(out, 'README.md'),
    `# ${siteConfig.businessName}

> **Preset**: \`${preset.presetId.toUpperCase()}\` (${preset.presetName})  
> **Category**: ${preset.categoryName} (${preset.groupName})  
> **Design System**: ${preset.designLabel} • \`${preset.layoutArchetype}\`

## Features
${preset.features.map((f) => `- ${f}`).join('\n')}

## Pages
- \`/\` — Full Business Homepage
- \`/about\` — Business Overview & Capabilities
- \`/catalog\` — Interactive ${preset.categoryName} Offerings
- \`/contact\` — Enquiry & Booking Portal

## Getting Started

\`\`\`bash
npm install
cp .env.example .env.local
npm run dev
\`\`\`

## Production Build & Verification

\`\`\`bash
npm run build
npm run start
\`\`\`

## Image Asset Licenses (\`assets/images/image-manifest.json\`)

| File | Role | Source | Creator | License |
|---|---|---|---|---|
${imgAttributionRows || '| (Configure custom images in src/data/site.config.json) | - | - | - | - |'}
`
  );

  return {
    targetDir: out,
    presetId: preset.presetId,
    repoName: options.repoName,
    siteConfig,
  };
}
