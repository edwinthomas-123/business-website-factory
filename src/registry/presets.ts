import { CATEGORIES } from './categories';
import type {
  CategoryGroupId,
  LayoutArchetypeA,
  LayoutArchetypeB,
  PaletteTokens,
  TypographyTokens,
  WebsitePreset,
} from './types';

const PALETTES_A: Record<CategoryGroupId, PaletteTokens[]> = {
  'food-hospitality': [
    { primary: '#7C2D12', secondary: '#292524', accent: '#D97706', surface: '#FFFBF7', surfaceAlt: '#F5EFE6', ink: '#1C1917', inkMuted: '#57534E', isDarkHero: false },
    { primary: '#1E3A2F', secondary: '#14241D', accent: '#C59B43', surface: '#FAF9F6', surfaceAlt: '#EFECE4', ink: '#171C19', inkMuted: '#525B56', isDarkHero: true },
  ],
  'retail-shopping': [
    { primary: '#18181B', secondary: '#3F3F46', accent: '#B45309', surface: '#FFFFFF', surfaceAlt: '#F8F7F4', ink: '#09090B', inkMuted: '#52525B', isDarkHero: false },
    { primary: '#4A2C2A', secondary: '#2E1A19', accent: '#C28E5C', surface: '#FDFBF9', surfaceAlt: '#F4ECE6', ink: '#1E1514', inkMuted: '#635351', isDarkHero: true },
  ],
  'professional-services': [
    { primary: '#0F172A', secondary: '#1E293B', accent: '#0284C7', surface: '#FFFFFF', surfaceAlt: '#F1F5F9', ink: '#0F172A', inkMuted: '#475569', isDarkHero: true },
    { primary: '#1E1B4B', secondary: '#312E81', accent: '#0D9488', surface: '#FAFAFC', surfaceAlt: '#EEF2FF', ink: '#1E1B4B', inkMuted: '#4B5563', isDarkHero: false },
  ],
  'healthcare-wellness': [
    { primary: '#0F766E', secondary: '#134E4A', accent: '#0369A1', surface: '#FFFFFF', surfaceAlt: '#F0FDFA', ink: '#0F172A', inkMuted: '#475569', isDarkHero: false },
    { primary: '#155E75', secondary: '#083344', accent: '#059669', surface: '#F8FAFC', surfaceAlt: '#ECFEFF', ink: '#0F172A', inkMuted: '#475569', isDarkHero: false },
  ],
  'education-learning': [
    { primary: '#1E3A8A', secondary: '#172554', accent: '#B45309', surface: '#FFFFFF', surfaceAlt: '#EFF6FF', ink: '#0F172A', inkMuted: '#475569', isDarkHero: true },
    { primary: '#312E81', secondary: '#1E1B4B', accent: '#D97706', surface: '#FCFBF7', surfaceAlt: '#F3F4F6', ink: '#111827', inkMuted: '#4B5563', isDarkHero: false },
  ],
  'property-construction': [
    { primary: '#292524', secondary: '#1C1917', accent: '#A16207', surface: '#FAF9F6', surfaceAlt: '#F1EFEA', ink: '#1C1917', inkMuted: '#57534E', isDarkHero: true },
    { primary: '#1F2937', secondary: '#111827', accent: '#B45309', surface: '#FFFFFF', surfaceAlt: '#F3F4F6', ink: '#111827', inkMuted: '#4B5563', isDarkHero: false },
  ],
  'beauty-lifestyle': [
    { primary: '#6B2D3E', secondary: '#3E1924', accent: '#C89B6E', surface: '#FFFDFB', surfaceAlt: '#F9F1F0', ink: '#261419', inkMuted: '#6B555B', isDarkHero: false },
    { primary: '#3B2F2F', secondary: '#241B1B', accent: '#D4A373', surface: '#FAF7F5', surfaceAlt: '#F1EAE4', ink: '#1E1616', inkMuted: '#5C4E4E', isDarkHero: true },
  ],
  'automotive-transport': [
    { primary: '#0F172A', secondary: '#1E293B', accent: '#DC2626', surface: '#FFFFFF', surfaceAlt: '#F1F5F9', ink: '#0F172A', inkMuted: '#475569', isDarkHero: true },
    { primary: '#1E293B', secondary: '#0F172A', accent: '#0284C7', surface: '#F8FAFC', surfaceAlt: '#E2E8F0', ink: '#0F172A', inkMuted: '#475569', isDarkHero: true },
  ],
  'manufacturing-industrial': [
    { primary: '#1E293B', secondary: '#0F172A', accent: '#D97706', surface: '#FFFFFF', surfaceAlt: '#F1F5F9', ink: '#0F172A', inkMuted: '#475569', isDarkHero: true },
    { primary: '#14532D', secondary: '#052E16', accent: '#CA8A04', surface: '#FAFAFA', surfaceAlt: '#F0FDF4', ink: '#111827', inkMuted: '#4B5563', isDarkHero: false },
  ],
  'events-media-creative': [
    { primary: '#4C1D95', secondary: '#2E1065', accent: '#D97706', surface: '#FFFDF9', surfaceAlt: '#F5F3FF', ink: '#1E1B4B', inkMuted: '#52525B', isDarkHero: true },
    { primary: '#831843', secondary: '#500724', accent: '#E11D48', surface: '#FFFFFF', surfaceAlt: '#FDF2F8', ink: '#1F2937', inkMuted: '#4B5563', isDarkHero: false },
  ],
  'fitness-sports': [
    { primary: '#064E3B', secondary: '#022C22', accent: '#10B981', surface: '#FFFFFF', surfaceAlt: '#ECFDF5', ink: '#0F172A', inkMuted: '#475569', isDarkHero: true },
    { primary: '#1E3A8A', secondary: '#172554', accent: '#0EA5E9', surface: '#F8FAFC', surfaceAlt: '#EFF6FF', ink: '#0F172A', inkMuted: '#475569', isDarkHero: false },
  ],
  'personal-community': [
    { primary: '#166534', secondary: '#14532D', accent: '#D97706', surface: '#FCFDFC', surfaceAlt: '#F0FDF4', ink: '#14261C', inkMuted: '#4B5E53', isDarkHero: false },
    { primary: '#1D4ED8', secondary: '#1E3A8A', accent: '#0D9488', surface: '#FFFFFF', surfaceAlt: '#EFF6FF', ink: '#0F172A', inkMuted: '#475569', isDarkHero: false },
  ],
  'financial-services': [
    { primary: '#0F2942', secondary: '#091A2B', accent: '#B45309', surface: '#FFFFFF', surfaceAlt: '#F1F5F9', ink: '#0F172A', inkMuted: '#475569', isDarkHero: true },
    { primary: '#14532D', secondary: '#052E16', accent: '#0369A1', surface: '#FAFBF9', surfaceAlt: '#ECFDF5', ink: '#0F172A', inkMuted: '#475569', isDarkHero: false },
  ],
  'agriculture-aquaculture': [
    { primary: '#365314', secondary: '#1A2E05', accent: '#CA8A04', surface: '#FCFDF8', surfaceAlt: '#F7FEE7', ink: '#1A2E05', inkMuted: '#4D5E3A', isDarkHero: false },
    { primary: '#0C4A6E', secondary: '#082F49', accent: '#059669', surface: '#FFFFFF', surfaceAlt: '#F0F9FF', ink: '#0F172A', inkMuted: '#475569', isDarkHero: true },
  ],
  'government-public-services': [
    { primary: '#1E3A8A', secondary: '#0F172A', accent: '#B45309', surface: '#FFFFFF', surfaceAlt: '#F1F5F9', ink: '#0F172A', inkMuted: '#334155', isDarkHero: false },
    { primary: '#0F4C81', secondary: '#092D4D', accent: '#047857', surface: '#F8FAFC', surfaceAlt: '#E2E8F0', ink: '#0F172A', inkMuted: '#334155', isDarkHero: false },
  ],
};

const PALETTES_B: Record<CategoryGroupId, PaletteTokens[]> = {
  'food-hospitality': [
    { primary: '#E11D48', secondary: '#18181B', accent: '#F59E0B', surface: '#FFFFFF', surfaceAlt: '#FFF1F2', ink: '#18181B', inkMuted: '#52525B', isDarkHero: true },
    { primary: '#0D9488', secondary: '#134E4A', accent: '#EA580C', surface: '#FAFAFA', surfaceAlt: '#F0FDFA', ink: '#0F172A', inkMuted: '#475569', isDarkHero: false },
  ],
  'retail-shopping': [
    { primary: '#4F46E5', secondary: '#1E1B4B', accent: '#EC4899', surface: '#FFFFFF', surfaceAlt: '#EEF2FF', ink: '#0F172A', inkMuted: '#475569', isDarkHero: false },
    { primary: '#059669', secondary: '#09090B', accent: '#F59E0B', surface: '#FAFAFA', surfaceAlt: '#ECFDF5', ink: '#09090B', inkMuted: '#52525B', isDarkHero: true },
  ],
  'professional-services': [
    { primary: '#2563EB', secondary: '#09090B', accent: '#7C3AED', surface: '#FFFFFF', surfaceAlt: '#EFF6FF', ink: '#09090B', inkMuted: '#52525B', isDarkHero: true },
    { primary: '#0EA5E9', secondary: '#0F172A', accent: '#10B981', surface: '#F8FAFC', surfaceAlt: '#E0F2FE', ink: '#0F172A', inkMuted: '#475569', isDarkHero: false },
  ],
  'healthcare-wellness': [
    { primary: '#0284C7', secondary: '#0F172A', accent: '#14B8A6', surface: '#FFFFFF', surfaceAlt: '#F0F9FF', ink: '#0F172A', inkMuted: '#475569', isDarkHero: false },
    { primary: '#10B981', secondary: '#064E3B', accent: '#0EA5E9', surface: '#FAFAFA', surfaceAlt: '#ECFDF5', ink: '#0F172A', inkMuted: '#475569', isDarkHero: true },
  ],
  'education-learning': [
    { primary: '#7C3AED', secondary: '#1E1B4B', accent: '#F59E0B', surface: '#FFFFFF', surfaceAlt: '#F5F3FF', ink: '#0F172A', inkMuted: '#475569', isDarkHero: false },
    { primary: '#0284C7', secondary: '#0F172A', accent: '#10B981', surface: '#F8FAFC', surfaceAlt: '#E0F2FE', ink: '#0F172A', inkMuted: '#475569', isDarkHero: true },
  ],
  'property-construction': [
    { primary: '#EA580C', secondary: '#18181B', accent: '#0284C7', surface: '#FFFFFF', surfaceAlt: '#FFF7ED', ink: '#18181B', inkMuted: '#52525B', isDarkHero: true },
    { primary: '#0F766E', secondary: '#111827', accent: '#F59E0B', surface: '#FAFAFA', surfaceAlt: '#F0FDFA', ink: '#111827', inkMuted: '#4B5563', isDarkHero: false },
  ],
  'beauty-lifestyle': [
    { primary: '#DB2777', secondary: '#1F2937', accent: '#8B5CF6', surface: '#FFFFFF', surfaceAlt: '#FDF2F8', ink: '#111827', inkMuted: '#4B5563', isDarkHero: false },
    { primary: '#09090B', secondary: '#18181B', accent: '#E11D48', surface: '#FAFAFA', surfaceAlt: '#F4F4F5', ink: '#09090B', inkMuted: '#52525B', isDarkHero: true },
  ],
  'automotive-transport': [
    { primary: '#EF4444', secondary: '#09090B', accent: '#3B82F6', surface: '#FFFFFF', surfaceAlt: '#FEF2F2', ink: '#09090B', inkMuted: '#52525B', isDarkHero: true },
    { primary: '#2563EB', secondary: '#0F172A', accent: '#F97316', surface: '#F8FAFC', surfaceAlt: '#EFF6FF', ink: '#0F172A', inkMuted: '#475569', isDarkHero: false },
  ],
  'manufacturing-industrial': [
    { primary: '#D97706', secondary: '#0F172A', accent: '#0284C7', surface: '#FFFFFF', surfaceAlt: '#FFFBEB', ink: '#0F172A', inkMuted: '#475569', isDarkHero: true },
    { primary: '#0284C7', secondary: '#09090B', accent: '#10B981', surface: '#F8FAFC', surfaceAlt: '#E0F2FE', ink: '#09090B', inkMuted: '#475569', isDarkHero: false },
  ],
  'events-media-creative': [
    { primary: '#7C3AED', secondary: '#09090B', accent: '#EC4899', surface: '#FFFFFF', surfaceAlt: '#F5F3FF', ink: '#09090B', inkMuted: '#52525B', isDarkHero: true },
    { primary: '#EA580C', secondary: '#18181B', accent: '#6366F1', surface: '#FAFAFA', surfaceAlt: '#FFF7ED', ink: '#18181B', inkMuted: '#52525B', isDarkHero: false },
  ],
  'fitness-sports': [
    { primary: '#16A34A', secondary: '#09090B', accent: '#FACC15', surface: '#FFFFFF', surfaceAlt: '#F0FDF4', ink: '#09090B', inkMuted: '#52525B', isDarkHero: true },
    { primary: '#E11D48', secondary: '#0F172A', accent: '#0EA5E9', surface: '#F8FAFC', surfaceAlt: '#FFF1F2', ink: '#0F172A', inkMuted: '#475569', isDarkHero: true },
  ],
  'personal-community': [
    { primary: '#0D9488', secondary: '#134E4A', accent: '#F59E0B', surface: '#FFFFFF', surfaceAlt: '#F0FDFA', ink: '#0F172A', inkMuted: '#475569', isDarkHero: false },
    { primary: '#6366F1', secondary: '#1E1B4B', accent: '#10B981', surface: '#FAFAFA', surfaceAlt: '#EEF2FF', ink: '#0F172A', inkMuted: '#475569', isDarkHero: false },
  ],
  'financial-services': [
    { primary: '#0369A1', secondary: '#0F172A', accent: '#10B981', surface: '#FFFFFF', surfaceAlt: '#F0F9FF', ink: '#0F172A', inkMuted: '#475569', isDarkHero: false },
    { primary: '#4F46E5', secondary: '#0F172A', accent: '#0EA5E9', surface: '#F8FAFC', surfaceAlt: '#EEF2FF', ink: '#0F172A', inkMuted: '#475569', isDarkHero: true },
  ],
  'agriculture-aquaculture': [
    { primary: '#15803D', secondary: '#052E16', accent: '#EA580C', surface: '#FFFFFF', surfaceAlt: '#F0FDF4', ink: '#0F172A', inkMuted: '#475569', isDarkHero: false },
    { primary: '#0284C7', secondary: '#082F49', accent: '#10B981', surface: '#F8FAFC', surfaceAlt: '#E0F2FE', ink: '#0F172A', inkMuted: '#475569', isDarkHero: true },
  ],
  'government-public-services': [
    { primary: '#0369A1', secondary: '#0F172A', accent: '#D97706', surface: '#FFFFFF', surfaceAlt: '#F0F9FF', ink: '#0F172A', inkMuted: '#334155', isDarkHero: false },
    { primary: '#047857', secondary: '#064E3B', accent: '#0284C7', surface: '#F8FAFC', surfaceAlt: '#ECFDF5', ink: '#0F172A', inkMuted: '#334155', isDarkHero: false },
  ],
};

const ARCHETYPES_A: LayoutArchetypeA[] = [
  'editorial-split',
  'classic-atelier',
  'luxury-framed',
  'warm-heritage',
  'clinical-trust',
  'architectural-grid',
  'executive-minimal',
  'civic-structured',
];

const ARCHETYPES_B: LayoutArchetypeB[] = [
  'bento-kinetic',
  'bold-asymmetric',
  'editorial-collage',
  'dark-spotlight',
  'modular-cards',
  'storytelling-band',
  'grid-brutalist',
  'interactive-hub',
];

const TYPO_A: TypographyTokens[] = [
  { displayFont: 'Playfair Display', bodyFont: 'Plus Jakarta Sans', scale: 'editorial' },
  { displayFont: 'Cormorant Garamond', bodyFont: 'Inter', scale: 'refined' },
  { displayFont: 'Lora', bodyFont: 'Source Sans 3', scale: 'editorial' },
  { displayFont: 'DM Serif Display', bodyFont: 'Plus Jakarta Sans', scale: 'refined' },
];

const TYPO_B: TypographyTokens[] = [
  { displayFont: 'Space Grotesk', bodyFont: 'Inter', monoFont: 'JetBrains Mono', scale: 'bold' },
  { displayFont: 'Syne', bodyFont: 'DM Sans', monoFont: 'JetBrains Mono', scale: 'bold' },
  { displayFont: 'Outfit', bodyFont: 'Plus Jakarta Sans', monoFont: 'Fira Code', scale: 'compact' },
  { displayFont: 'Bricolage Grotesque', bodyFont: 'Inter', monoFont: 'JetBrains Mono', scale: 'bold' },
];

const NAV_A: WebsitePreset['navStyle'][] = ['split-minimal', 'centered-serif'];
const NAV_B: WebsitePreset['navStyle'][] = ['utility-pill', 'asymmetric-bar', 'sidebar-compact'];

const HERO_A: WebsitePreset['heroStyle'][] = ['framed-editorial', 'full-bleed-serif', 'civic-banner'];
const HERO_B: WebsitePreset['heroStyle'][] = ['bento-showcase', 'collage-split', 'spotlight-dark'];

export const GITHUB_OWNER = process.env.GITHUB_OWNER || 'edwinthomas-123';

export const PRESETS: WebsitePreset[] = CATEGORIES.flatMap((cat, idx) => {
  const palAList = PALETTES_A[cat.groupId];
  const palBList = PALETTES_B[cat.groupId];

  const palA = palAList[idx % palAList.length];
  const palB = palBList[idx % palBList.length];

  const archA =
    cat.industryFamily === 'healthcare'
      ? 'clinical-trust'
      : cat.industryFamily === 'government'
        ? 'civic-structured'
        : cat.industryFamily === 'property'
          ? 'architectural-grid'
          : ARCHETYPES_A[idx % ARCHETYPES_A.length];

  const archB = ARCHETYPES_B[(idx + 3) % ARCHETYPES_B.length];

  const typoA = TYPO_A[idx % TYPO_A.length];
  const typoB = TYPO_B[idx % TYPO_B.length];

  const repoA = `website-${cat.slug}-design-a`;
  const repoB = `website-${cat.slug}-design-b`;
  const monorepoBase = `https://github.com/${GITHUB_OWNER}/business-website-factory/tree/main`;

  const presetA: WebsitePreset = {
    serial: idx * 2 + 1,
    presetId: `${cat.id}-a`,
    presetName: `${cat.name} — Signature Editorial`,
    categoryId: cat.id,
    categoryName: cat.name,
    categorySlug: cat.slug,
    groupId: cat.groupId,
    groupName: cat.groupName,
    industryFamily: cat.industryFamily,
    design: 'A',
    designLabel: 'Premium / Elegant',
    layoutArchetype: archA,
    navStyle: NAV_A[idx % NAV_A.length],
    heroStyle:
      cat.industryFamily === 'government'
        ? 'civic-banner'
        : HERO_A[idx % 2],
    palette: palA,
    typography: typoA,
    repoName: repoA,
    repoUrl: `${monorepoBase}/presets/${cat.slug}/design-a`,
    websiteFolder: `presets/${cat.slug}/design-a`,
    imageFolder: `assets/images/${cat.groupId}/${cat.slug}/design-a`,
    manifestPath: `assets/images/${cat.groupId}/${cat.slug}/design-a/image-manifest.json`,
    screenshotPaths: {
      desktopHome: `presets/${cat.slug}/design-a/screenshots/desktop-home.png`,
      mobileHome: `presets/${cat.slug}/design-a/screenshots/mobile-home.png`,
      innerPage: `presets/${cat.slug}/design-a/screenshots/inner-page.png`,
    },
    features: cat.features,
    includedPages: cat.includedPages,
  };

  const presetB: WebsitePreset = {
    serial: idx * 2 + 2,
    presetId: `${cat.id}-b`,
    presetName: `${cat.name} — Modern Studio`,
    categoryId: cat.id,
    categoryName: cat.name,
    categorySlug: cat.slug,
    groupId: cat.groupId,
    groupName: cat.groupName,
    industryFamily: cat.industryFamily,
    design: 'B',
    designLabel: 'Modern / Creative',
    layoutArchetype: archB,
    navStyle: NAV_B[idx % NAV_B.length],
    heroStyle: HERO_B[idx % HERO_B.length],
    palette: palB,
    typography: typoB,
    repoName: repoB,
    repoUrl: `${monorepoBase}/presets/${cat.slug}/design-b`,
    websiteFolder: `presets/${cat.slug}/design-b`,
    imageFolder: `assets/images/${cat.groupId}/${cat.slug}/design-b`,
    manifestPath: `assets/images/${cat.groupId}/${cat.slug}/design-b/image-manifest.json`,
    screenshotPaths: {
      desktopHome: `presets/${cat.slug}/design-b/screenshots/desktop-home.png`,
      mobileHome: `presets/${cat.slug}/design-b/screenshots/mobile-home.png`,
      innerPage: `presets/${cat.slug}/design-b/screenshots/inner-page.png`,
    },
    features: cat.features,
    includedPages: cat.includedPages,
  };

  return [presetA, presetB];
});

export function getPresetById(presetId: string): WebsitePreset | undefined {
  return PRESETS.find((p) => p.presetId === presetId);
}
