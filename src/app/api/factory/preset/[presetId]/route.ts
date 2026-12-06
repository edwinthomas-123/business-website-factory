import { NextRequest, NextResponse } from 'next/server';
import { getPresetById } from '@/registry/presets';
import { getCategoryById } from '@/registry/categories';
import {
  buildDefaultCustomConfig,
  loadPresetImagesFromDisk,
} from '@/engine/config-builder';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ presetId: string }> }
) {
  const { presetId } = await context.params;
  const preset = getPresetById(presetId);
  if (!preset) {
    return NextResponse.json({ error: 'Preset not found' }, { status: 404 });
  }
  const category = getCategoryById(preset.categoryId)!;
  const defaultConfig = buildDefaultCustomConfig(presetId);
  const { images, manifest } = loadPresetImagesFromDisk(presetId, process.cwd(), 'factory-api');

  return NextResponse.json({
    preset,
    category,
    defaultConfig,
    images,
    manifest,
  });
}
