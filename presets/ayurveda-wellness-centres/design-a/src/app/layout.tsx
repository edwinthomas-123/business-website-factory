import type { Metadata } from 'next';
import './globals.css';
import siteConfig from '@/data/site.config.json';

export const metadata: Metadata = {
  title: 'PranaVeda Ayurveda Retreat — Ayurveda and wellness centres',
  description: 'PranaVeda Ayurveda Retreat delivers trusted ayurveda and wellness centres backed by modern systems, transparent pricing, and dedicated service.',
  openGraph: {
    title: 'PranaVeda Ayurveda Retreat',
    description: 'PranaVeda Ayurveda Retreat — Signature Ayurveda & Curated Craft',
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
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM%20Serif%20Display:wght@500;600;700;800&family=Plus%20Jakarta%20Sans:wght@400;500;600;700&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
