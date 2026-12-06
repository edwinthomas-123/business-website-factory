import { PresetSite } from '@/components/PresetSite';
import type { StandaloneSiteConfig } from '@/components/site-types';
import siteConfig from '@/data/site.config.json';

export default function HomePage() {
  return <PresetSite config={siteConfig as unknown as StandaloneSiteConfig} />;
}
