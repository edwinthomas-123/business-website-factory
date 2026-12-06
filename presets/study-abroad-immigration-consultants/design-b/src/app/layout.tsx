import type { Metadata } from 'next';
import './globals.css';
import siteConfig from '@/data/site.config.json';

export const metadata: Metadata = {
  title: 'Meridian Study Advisors — Study abroad and immigration consultants',
  description: 'Meridian Study Advisors delivers trusted study abroad and immigration consultants backed by modern systems, transparent pricing, and dedicated service.',
  openGraph: {
    title: 'Meridian Study Advisors',
    description: 'Modern Study abroad Built for Speed, Clarity & Trust',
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
