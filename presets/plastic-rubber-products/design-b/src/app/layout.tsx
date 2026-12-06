import type { Metadata } from 'next';
import './globals.css';
import siteConfig from '@/data/site.config.json';

export const metadata: Metadata = {
  title: 'ElastoTech Polymers — Plastic and rubber products',
  description: 'ElastoTech Polymers delivers trusted plastic and rubber products backed by modern systems, transparent pricing, and dedicated service.',
  openGraph: {
    title: 'ElastoTech Polymers',
    description: 'Modern Plastic Built for Speed, Clarity & Trust',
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
