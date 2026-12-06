import Link from 'next/link';
import siteConfig from '@/data/site.config.json';

export default function AboutPage() {
  return (
    <main className="min-h-screen px-6 py-16 max-w-4xl mx-auto space-y-6">
      <Link href="/" className="text-sm font-semibold underline" style={{ color: siteConfig.palette.primary }}>
        ← Back to {siteConfig.businessName}
      </Link>
      <h1 className="text-4xl font-bold">{siteConfig.businessName}</h1>
      <p className="text-base text-slate-600 leading-relaxed">{siteConfig.description}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
        {siteConfig.features.map((f: string) => (
          <div key={f} className="p-4 rounded-xl border bg-slate-50 text-sm font-semibold">{f}</div>
        ))}
      </div>
    </main>
  );
}
