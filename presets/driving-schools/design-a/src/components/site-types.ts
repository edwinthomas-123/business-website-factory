export interface StandaloneSiteItem {
  title: string;
  subtitle: string;
  priceOrMeta: string;
  category: string;
}

export interface StandaloneSiteImage {
  src: string;
  alt: string;
  role: 'hero' | 'supporting' | 'catalog';
  attribution?: string;
}

export interface StandaloneSiteConfig {
  presetId: string;
  presetName: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  groupName: string;
  industryFamily: string;
  design: 'A' | 'B';
  designLabel: 'Premium / Elegant' | 'Modern / Creative';
  layoutArchetype: string;
  navStyle: string;
  heroStyle: string;
  palette: {
    primary: string;
    secondary: string;
    accent: string;
    surface: string;
    surfaceAlt: string;
    ink: string;
    inkMuted: string;
    isDarkHero: boolean;
  };
  typography: {
    displayFont: string;
    bodyFont: string;
    monoFont?: string;
    scale: string;
  };
  businessName: string;
  tagline: string;
  description: string;
  logoText: string;
  logoDataUrl?: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  mapsUrl: string;
  openingHours: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  features: string[];
  includedPages: string[];
  complianceMode?: 'healthcare' | 'financial' | 'government';
  complianceDisclaimer?: string;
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
  items: StandaloneSiteItem[];
  images: StandaloneSiteImage[];
}
