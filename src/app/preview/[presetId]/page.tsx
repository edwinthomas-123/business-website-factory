'use client';

import React, { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Monitor, Smartphone } from 'lucide-react';
import { PresetSite } from '@/components/site/PresetSite';
import type { StandaloneSiteConfig } from '@/components/site/site-types';
import type { BusinessCustomConfig } from '@/registry/types';
import { getPresetById } from '@/registry/presets';
import { getCategoryById } from '@/registry/categories';

export default function FullPreviewPage({
  params,
}: {
  params: Promise<{ presetId: string }>;
}) {
  const { presetId } = use(params);
  const [siteConfig, setSiteConfig] = useState<StandaloneSiteConfig | null>(null);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  useEffect(() => {
    fetch(`/api/factory/preset/${presetId}`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.preset) return;
        const preset = getPresetById(presetId)!;
        const cat = getCategoryById(preset.categoryId)!;
        let custom: BusinessCustomConfig = data.defaultConfig;
        try {
          const saved = window.localStorage.getItem(`factory_preview_${presetId}`);
          if (saved) custom = JSON.parse(saved);
        } catch {
          // ignore
        }

        const imgs = [...(data.images || [])];
        if (custom.customImages?.hero) {
          const idx = imgs.findIndex((i) => i.role === 'hero');
          const customHero = { src: custom.customImages.hero, alt: custom.businessName, role: 'hero' as const };
          if (idx >= 0) imgs[idx] = customHero;
          else imgs.unshift(customHero);
        }

        setSiteConfig({
          presetId: preset.presetId,
          presetName: preset.presetName,
          categoryId: cat.id,
          categoryName: cat.name,
          categorySlug: cat.slug,
          groupName: cat.groupName,
          industryFamily: cat.industryFamily,
          design: preset.design,
          designLabel: preset.designLabel,
          layoutArchetype: preset.layoutArchetype,
          navStyle: preset.navStyle,
          heroStyle: preset.heroStyle,
          palette: {
            ...preset.palette,
            primary: custom.primaryColor || preset.palette.primary,
            accent: custom.accentColor || preset.palette.accent,
          },
          typography: preset.typography,
          businessName: custom.businessName,
          tagline: custom.tagline,
          description: custom.description,
          logoText: custom.logoText || custom.businessName,
          logoDataUrl: custom.logoDataUrl,
          phone: custom.phone,
          whatsapp: custom.whatsapp,
          email: custom.email,
          address: custom.address,
          mapsUrl: custom.mapsUrl,
          openingHours: custom.openingHours,
          primaryCtaLabel: cat.primaryCtaLabel,
          secondaryCtaLabel: cat.secondaryCtaLabel,
          features: cat.features,
          includedPages: [...cat.includedPages, ...(custom.extraPages || [])],
          complianceMode: cat.complianceMode,
          complianceDisclaimer: cat.complianceDisclaimer,
          socialLinks: custom.socialLinks,
          enabledSections: custom.enabledSections,
          items: custom.items?.length ? custom.items : cat.sampleItems,
          images: imgs,
        });
      });
  }, [presetId]);

  if (!siteConfig) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        Loading live preset preview...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <div className="bg-slate-950 text-white px-4 py-2.5 flex items-center justify-between border-b border-slate-800 text-xs">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 hover:bg-slate-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Factory
          </Link>
          <span className="font-semibold">
            {siteConfig.businessName} ({siteConfig.presetId.toUpperCase()} • {siteConfig.designLabel})
          </span>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-800 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setViewport('desktop')}
            className={`px-2.5 py-1 rounded flex items-center gap-1 cursor-pointer ${
              viewport === 'desktop' ? 'bg-indigo-600 text-white' : 'text-slate-300'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" /> Desktop
          </button>
          <button
            type="button"
            onClick={() => setViewport('mobile')}
            className={`px-2.5 py-1 rounded flex items-center gap-1 cursor-pointer ${
              viewport === 'mobile' ? 'bg-indigo-600 text-white' : 'text-slate-300'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" /> Mobile
          </button>
        </div>
      </div>

      <div className="flex-1 flex justify-center overflow-auto bg-slate-800/70 p-0 sm:p-4">
        <div
          className={`bg-white shadow-2xl overflow-y-auto transition-all ${
            viewport === 'mobile'
              ? 'w-[390px] rounded-3xl border-4 border-slate-700 my-2'
              : 'w-full rounded-lg'
          }`}
        >
          <PresetSite config={siteConfig} />
        </div>
      </div>
    </div>
  );
}
