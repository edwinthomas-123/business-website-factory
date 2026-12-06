import Link from 'next/link';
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
