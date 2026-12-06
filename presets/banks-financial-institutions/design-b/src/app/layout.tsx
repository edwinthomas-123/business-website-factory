import type { Metadata } from 'next';
import './globals.css';
import siteConfig from '@/data/site.config.json';

export const metadata: Metadata = {
  title: 'Meridian Trust Banking — Banks and financial institutions',
  description: 'Meridian Trust Banking delivers trusted banks and financial institutions backed by modern systems, transparent pricing, and dedicated service.',
  openGraph: {
    title: 'Meridian Trust Banking',
    description: 'Modern Banks Built for Speed, Clarity & Trust',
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
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage%20Grotesque:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
