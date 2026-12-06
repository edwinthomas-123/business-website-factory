import type { Metadata } from 'next';
import './globals.css';
import siteConfig from '@/data/site.config.json';

export const metadata: Metadata = {
  title: 'PublicWorks InfoHub Template — Government departments and public information portals',
  description: 'PublicWorks InfoHub Template delivers trusted government departments and public information portals backed by modern systems, transparent pricing, and dedicated service.',
  openGraph: {
    title: 'PublicWorks InfoHub Template',
    description: 'Modern Government departments Built for Speed, Clarity & Trust',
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
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Syne:wght@500;600;700;800&family=DM%20Sans:wght@400;500;600;700&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
