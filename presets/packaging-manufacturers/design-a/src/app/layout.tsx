import type { Metadata } from 'next';
import './globals.css';
import siteConfig from '@/data/site.config.json';

export const metadata: Metadata = {
  title: 'BoxCraft Industrial Packaging — Packaging manufacturers',
  description: 'BoxCraft Industrial Packaging delivers trusted packaging manufacturers backed by modern systems, transparent pricing, and dedicated service.',
  openGraph: {
    title: 'BoxCraft Industrial Packaging',
    description: 'BoxCraft Industrial Packaging — Signature Packaging manufacturers & Curated Craft',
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
