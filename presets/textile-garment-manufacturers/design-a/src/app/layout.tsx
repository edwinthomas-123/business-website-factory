import type { Metadata } from 'next';
import './globals.css';
import siteConfig from '@/data/site.config.json';

export const metadata: Metadata = {
  title: 'LoomWorks Apparel Mfg. — Textile and garment manufacturers',
  description: 'LoomWorks Apparel Mfg. delivers trusted textile and garment manufacturers backed by modern systems, transparent pricing, and dedicated service.',
  openGraph: {
    title: 'LoomWorks Apparel Mfg.',
    description: 'LoomWorks Apparel Mfg. — Signature Textile & Curated Craft',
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
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lora:wght@500;600;700;800&family=Source%20Sans%203:wght@400;500;600;700&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
