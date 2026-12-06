# Business Website Factory — 116 Categories, 232 Presets

A modular, production-grade website generation factory spanning **116 business categories** and **232 individually designed website presets** (*Design A: Premium / Elegant* and *Design B: Modern / Creative*), each with verified commercial-use WebP image collections, industry-specific modules, SEO routes, and independent customer repository export.

## Recommended Architecture (Zero GitHub Rate Limits)

- **1 Public Master Monorepo (`business-website-factory`)**: Contains the Factory Dashboard, REST API, all **232 independent preset folders** (`presets/<category-slug>/design-a|b`), all **1,160 verified WebP images** (`assets/images/...`), and the complete 232-entry inventory (`WEBSITE-REPO-IMAGE-INDEX.{md,csv,json}`).
- **Per-Customer Public Repos On Demand**: When generating a site for a real customer, export independently via `POST /api/factory/export` or `npx tiged` and push **1 dedicated public repo** just for that customer.

## Automated App Integration API

Your external/hosted app can programmatically discover, pull, customize, and export any of the 232 presets:

- `GET /api/factory/catalog` — Full JSON registry of all 116 categories & 232 presets.
- `GET /api/factory/preset/[presetId]` — Preset config schema, palette, typography & image manifest.
- `GET /api/factory/preset/[presetId]/bundle?format=json|zip` — Complete standalone Next.js source tree + images ready for automated customization & deployment.
- `POST /api/factory/export` — Compiles a custom customer `site.config.json` and exports an independent folder, `.zip`, or new public GitHub repository.
- **Direct Monorepo Subfolder Pull (`tiged`)**:
  ```bash
  npx tiged edwinthomas-123/business-website-factory/presets/restaurants-family-dining/design-a my-client-site
  ```

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
