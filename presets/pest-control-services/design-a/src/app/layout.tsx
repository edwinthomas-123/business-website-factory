import type { Metadata } from 'next';
import './globals.css';
import siteConfig from '@/data/site.config.json';

export const metadata: Metadata = {
  title: 'ShieldGuard Pest Solutions — Pest control services',
  description: 'ShieldGuard Pest Solutions delivers trusted pest control services backed by modern systems, transparent pricing, and dedicated service.',
  openGraph: {
    title: 'ShieldGuard Pest Solutions',
    description: 'ShieldGuard Pest Solutions — Signature Pest control services & Curated Craft',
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
