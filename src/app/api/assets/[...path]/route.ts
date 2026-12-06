import fs from 'node:fs';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await context.params;
  const rel = segments.join('/');

  // Only allow safe paths inside assets/images or presets/*/screenshots
  if (
    rel.includes('..') ||
    (!rel.startsWith('assets/images/') && !rel.startsWith('presets/'))
  ) {
    return NextResponse.json({ error: 'Invalid asset path' }, { status: 403 });
  }

  const rootDir = process.cwd();
  const abs = path.resolve(rootDir, rel);
  if (!abs.startsWith(rootDir) || !fs.existsSync(abs) || fs.statSync(abs).isDirectory()) {
    return NextResponse.json({ error: 'Asset not found' }, { status: 404 });
  }

  const ext = path.extname(abs).toLowerCase();
  const mime =
    ext === '.webp'
      ? 'image/webp'
      : ext === '.png'
        ? 'image/png'
        : ext === '.jpg' || ext === '.jpeg'
          ? 'image/jpeg'
          : ext === '.json'
            ? 'application/json'
            : 'application/octet-stream';

  const buf = fs.readFileSync(abs);
  return new NextResponse(buf, {
    status: 200,
    headers: {
      'Content-Type': mime,
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
