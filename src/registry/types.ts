export type CategoryGroupId =
  | 'food-hospitality'
  | 'retail-shopping'
  | 'professional-services'
  | 'healthcare-wellness'
  | 'education-learning'
  | 'property-construction'
  | 'beauty-lifestyle'
  | 'automotive-transport'
  | 'manufacturing-industrial'
  | 'events-media-creative'
  | 'fitness-sports'
  | 'personal-community'
  | 'financial-services'
  | 'agriculture-aquaculture'
  | 'government-public-services';

export type IndustryFamily =
  | 'food'
  | 'hospitality'
  | 'retail'
  | 'professional'
  | 'healthcare'
  | 'education'
  | 'property'
  | 'beauty'
  | 'automotive'
  | 'manufacturing'
  | 'events'
  | 'fitness'
  | 'community'
  | 'financial'
  | 'agriculture'
  | 'government';

export type DesignVariant = 'A' | 'B';

export type LayoutArchetypeA =
  | 'editorial-split'
  | 'classic-atelier'
  | 'luxury-framed'
  | 'warm-heritage'
  | 'clinical-trust'
  | 'architectural-grid'
  | 'executive-minimal'
  | 'civic-structured';

export type LayoutArchetypeB =
  | 'bento-kinetic'
  | 'bold-asymmetric'
  | 'editorial-collage'
  | 'dark-spotlight'
  | 'modular-cards'
  | 'storytelling-band'
  | 'grid-brutalist'
  | 'interactive-hub';

export interface CategoryDefinition {
  serial: number;
  id: string; // '001' .. '116'
  slug: string;
  name: string;
  groupId: CategoryGroupId;
  groupName: string;
  industryFamily: IndustryFamily;
  summary: string;
  features: string[];
  includedPages: string[];
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  complianceMode?: 'healthcare' | 'financial' | 'government';
  complianceDisclaimer?: string;
  imageQueriesA: {
    hero: string;
    supporting: string;
    catalog: string;
  };
  imageQueriesB: {
    hero: string;
    supporting: string;
    catalog: string;
  };
  sampleBrandA: string;
  sampleBrandB: string;
  sampleTaglineA: string;
  sampleTaglineB: string;
  sampleItems: Array<{
    title: string;
    subtitle: string;
    priceOrMeta: string;
    category: string;
  }>;
}

export interface PaletteTokens {
  primary: string;
  secondary: string;
  accent: string;
  surface: string;
  surfaceAlt: string;
  ink: string;
  inkMuted: string;
  isDarkHero: boolean;
}

export interface TypographyTokens {
  displayFont: string;
  bodyFont: string;
  monoFont?: string;
  scale: 'refined' | 'bold' | 'compact' | 'editorial';
}

export interface WebsitePreset {
  serial: number; // 1..232
  presetId: string; // e.g. '001-a'
  presetName: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  groupId: CategoryGroupId;
  groupName: string;
  industryFamily: IndustryFamily;
  design: DesignVariant;
  designLabel: 'Premium / Elegant' | 'Modern / Creative';
  layoutArchetype: LayoutArchetypeA | LayoutArchetypeB;
  navStyle: 'split-minimal' | 'centered-serif' | 'utility-pill' | 'asymmetric-bar' | 'sidebar-compact';
  heroStyle: 'framed-editorial' | 'full-bleed-serif' | 'bento-showcase' | 'collage-split' | 'spotlight-dark' | 'civic-banner';
  palette: PaletteTokens;
  typography: TypographyTokens;
  repoName: string; // e.g. website-restaurants-design-a
  repoUrl: string;
  websiteFolder: string; // presets/<categorySlug>/design-a
  imageFolder: string; // assets/images/<groupId>/<categorySlug>/design-a
  manifestPath: string;
  screenshotPaths: {
    desktopHome: string;
    mobileHome: string;
    innerPage: string;
  };
  features: string[];
  includedPages: string[];
}

export interface BusinessCustomConfig {
  presetId: string;
  businessName: string;
  tagline: string;
  description: string;
  logoText: string;
  logoDataUrl?: string;
  primaryColor: string;
  accentColor: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  mapsUrl: string;
  openingHours: string;
  socialLinks: {
    instagram?: string;
    facebook?: string;
    linkedin?: string;
    youtube?: string;
  };
  enabledSections: {
    hero: boolean;
    about: boolean;
    catalog: boolean;
    gallery: boolean;
    testimonials: boolean;
    faq: boolean;
    contact: boolean;
  };
  extraPages: string[];
  items: Array<{
    title: string;
    subtitle: string;
    priceOrMeta: string;
    category: string;
  }>;
  customImages?: {
    hero?: string;
    supporting?: string[];
  };
}

export interface ImageManifestEntry {
  fileName: string;
  relativePath: string;
  role: 'hero' | 'supporting' | 'catalog';
  source: string;
  sourceUrl: string;
  creator: string;
  creatorUrl: string;
  license: string;
  licenseUrl: string;
  dateObtained: string;
  intendedUsage: string;
  attribution: string;
  width: number;
  height: number;
}

export interface PresetImageManifest {
  presetId: string;
  categorySlug: string;
  design: DesignVariant;
  verifiedCommercialUse: boolean;
  images: ImageManifestEntry[];
}
