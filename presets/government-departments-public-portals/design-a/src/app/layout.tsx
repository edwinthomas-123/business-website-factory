import type { Metadata } from 'next';
import './globals.css';
import siteConfig from '@/data/site.config.json';

export const metadata: Metadata = {
  title: 'CivicInfo Public Portal Template — Government departments and public information portals',
  description: 'CivicInfo Public Portal Template delivers trusted government departments and public information portals backed by modern systems, transparent pricing, and dedicated service.',
  openGraph: {
    title: 'CivicInfo Public Portal Template',
    description: 'CivicInfo Public Portal Template — Signature Government departments & Curated Craft',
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
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant%20Garamond:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
