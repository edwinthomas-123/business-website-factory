import fs from 'node:fs';
import path from 'node:path';
import { getCategoryById } from '@/registry/categories';
import { getPresetById } from '@/registry/presets';
import type { BusinessCustomConfig, PresetImageManifest } from '@/registry/types';
import type { StandaloneSiteConfig, StandaloneSiteImage } from '@/components/site/site-types';

export function buildDefaultCustomConfig(presetId: string): BusinessCustomConfig {
  const preset = getPresetById(presetId);
  if (!preset) {
    throw new Error(`Unknown preset ID: ${presetId}`);
  }
  const cat = getCategoryById(preset.categoryId)!;
  const brand = preset.design === 'A' ? cat.sampleBrandA : cat.sampleBrandB;
  const tagline = preset.design === 'A' ? cat.sampleTaglineA : cat.sampleTaglineB;

  return {
    presetId: preset.presetId,
    businessName: brand,
    tagline,
    description: `${brand} delivers trusted ${cat.name.toLowerCase()} backed by modern systems, transparent pricing, and dedicated service.`,
    logoText: brand,
    primaryColor: preset.palette.primary,
    accentColor: preset.palette.accent,
    phone: '+91 98470 12345',
    whatsapp: '+91 98470 12345',
    email: `hello@${cat.slug.split('-')[0]}.example.com`,
    address: 'MG Road, Commercial Plaza, Kochi, Kerala 682016',
    mapsUrl: 'https://maps.google.com/?q=MG+Road+Kochi',
    openingHours:
      cat.industryFamily === 'healthcare'
        ? 'Mon–Sat: 8:30 AM – 8:30 PM'
        : 'Mon–Sun: 9:00 AM – 9:30 PM',
    socialLinks: {
      instagram: 'https://instagram.com',
      facebook: 'https://facebook.com',
      linkedin: 'https://linkedin.com',
    },
    enabledSections: {
      hero: true,
      about: true,
      catalog: true,
      gallery: true,
      testimonials: true,
      faq: true,
      contact: true,
    },
    extraPages: [],
    items: cat.sampleItems,
  };
}

export function loadPresetImagesFromDisk(
  presetId: string,
  rootDir: string = process.cwd(),
  mode: 'factory-api' | 'standalone-public' = 'factory-api'
): { images: StandaloneSiteImage[]; manifest: PresetImageManifest | null } {
  const preset = getPresetById(presetId);
  if (!preset) return { images: [], manifest: null };

  const manifestFile = path.join(rootDir, preset.manifestPath);
  if (!fs.existsSync(manifestFile)) {
    return { images: [], manifest: null };
  }

  try {
    const manifest = JSON.parse(
      fs.readFileSync(manifestFile, 'utf8')
    ) as PresetImageManifest;

    const images: StandaloneSiteImage[] = manifest.images.map((im) => ({
      src:
        mode === 'standalone-public'
          ? `/images/${im.relativePath}`
          : `/api/assets/${preset.imageFolder}/${im.relativePath}`,
      alt: `${preset.categoryName} - ${im.intendedUsage}`,
      role: im.role,
      attribution: im.attribution,
    }));

    return { images, manifest };
  } catch {
    return { images: [], manifest: null };
  }
}

export function compileStandaloneConfig(
  custom: BusinessCustomConfig,
  rootDir: string = process.cwd(),
  imageMode: 'factory-api' | 'standalone-public' = 'factory-api'
): StandaloneSiteConfig {
  const preset = getPresetById(custom.presetId);
  if (!preset) throw new Error(`Preset ${custom.presetId} not found`);
  const cat = getCategoryById(preset.categoryId)!;

  const { images: diskImages } = loadPresetImagesFromDisk(
    preset.presetId,
    rootDir,
    imageMode
  );

  const mergedImages: StandaloneSiteImage[] = [...diskImages];
  if (custom.customImages?.hero) {
    const idx = mergedImages.findIndex((i) => i.role === 'hero');
    const heroObj: StandaloneSiteImage = {
      src: custom.customImages.hero,
      alt: `${custom.businessName} hero`,
      role: 'hero',
    };
    if (idx >= 0) mergedImages[idx] = heroObj;
    else mergedImages.unshift(heroObj);
  }

  return {
    presetId: preset.presetId,
    presetName: preset.presetName,
    categoryId: cat.id,
    categoryName: cat.name,
    categorySlug: cat.slug,
    groupName: cat.groupName,
    industryFamily: cat.industryFamily,
    design: preset.design,
    designLabel: preset.designLabel,
    layoutArchetype: preset.layoutArchetype,
    navStyle: preset.navStyle,
    heroStyle: preset.heroStyle,
    palette: {
      ...preset.palette,
      primary: custom.primaryColor || preset.palette.primary,
      accent: custom.accentColor || preset.palette.accent,
    },
    typography: preset.typography,
    businessName: custom.businessName,
    tagline: custom.tagline,
    description: custom.description,
    logoText: custom.logoText || custom.businessName,
    logoDataUrl: custom.logoDataUrl,
    phone: custom.phone,
    whatsapp: custom.whatsapp,
    email: custom.email,
    address: custom.address,
    mapsUrl: custom.mapsUrl,
    openingHours: custom.openingHours,
    primaryCtaLabel: cat.primaryCtaLabel,
    secondaryCtaLabel: cat.secondaryCtaLabel,
    features: cat.features,
    includedPages: [...cat.includedPages, ...(custom.extraPages || [])],
    complianceMode: cat.complianceMode,
    complianceDisclaimer: cat.complianceDisclaimer,
    socialLinks: custom.socialLinks,
    enabledSections: custom.enabledSections,
    items: custom.items.length > 0 ? custom.items : cat.sampleItems,
    images: mergedImages,
  };
}
