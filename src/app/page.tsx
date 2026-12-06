'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Factory,
  Search,
  Sparkles,
  Palette,
  Layers,
  Eye,
  Download,
  Github,
  FolderGit2,
  CheckCircle2,
  Monitor,
  Smartphone,
  Plus,
  Trash2,
  Upload,
  ExternalLink,
  MapPin,
  LayoutGrid,
} from 'lucide-react';
import { toast } from 'sonner';
import { PresetSite } from '@/components/site/PresetSite';
import type { StandaloneSiteConfig, StandaloneSiteImage } from '@/components/site/site-types';
import type { BusinessCustomConfig, CategoryDefinition, WebsitePreset } from '@/registry/types';

type CatalogPreset = WebsitePreset & {
  imageCount: number;
  heroImageUrl: string | null;
  desktopScreenshotUrl: string | null;
  mobileScreenshotUrl: string | null;
  publishInfo: { status: string; url: string; commit?: string; branch?: string } | null;
  qcInfo: { buildPassed: boolean; testsPassed: boolean; statusLabel: string } | null;
};

export default function WebsiteFactoryDashboard() {
  const [categories, setCategories] = useState<CategoryDefinition[]>([]);
  const [presets, setPresets] = useState<CatalogPreset[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('001');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('001-a');

  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<
    'design' | 'customize' | 'export'
  >('design');
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');

  const [customConfig, setCustomConfig] = useState<BusinessCustomConfig | null>(null);
  const [presetImages, setPresetImages] = useState<StandaloneSiteImage[]>([]);
  const [exportRepoName, setExportRepoName] = useState('');
  const [exportBusy, setExportBusy] = useState(false);
  const [publishResult, setPublishResult] = useState<{
    repoName: string;
    url?: string;
    visibility?: string;
    status: string;
    commit?: string;
    branch?: string;
    exportedPath?: string;
    message?: string;
  } | null>(null);

  useEffect(() => {
    fetch('/api/factory/catalog')
      .then((r) => r.json())
      .then((data) => {
        setCategories(data.categories || []);
        setPresets(data.presets || []);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedPresetId) return;
    fetch(`/api/factory/preset/${selectedPresetId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.defaultConfig) {
          setCustomConfig(data.defaultConfig);
          const slug = String(data.defaultConfig.businessName || selectedPresetId)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
          setExportRepoName(`${slug}-website`);
        }
        setPresetImages(data.images || []);
      });
  }, [selectedPresetId]);

  // Persist live custom edits for fullscreen /preview/[presetId]
  useEffect(() => {
    if (customConfig && selectedPresetId) {
      try {
        window.localStorage.setItem(
          `factory_preview_${selectedPresetId}`,
          JSON.stringify(customConfig)
        );
      } catch {
        // ignore quota
      }
    }
  }, [customConfig, selectedPresetId]);

  const groups = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) map.set(c.groupId, c.groupName);
    return Array.from(map.entries());
  }, [categories]);

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories.filter((c) => {
      if (selectedGroup !== 'all' && c.groupId !== selectedGroup) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.id.includes(q) ||
        c.groupName.toLowerCase().includes(q) ||
        c.features.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [categories, search, selectedGroup]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.id === selectedCategoryId) || categories[0],
    [categories, selectedCategoryId]
  );

  const pairPresets = useMemo(
    () => presets.filter((p) => p.categoryId === activeCategory?.id),
    [presets, activeCategory]
  );

  const activePreset = useMemo(
    () => presets.find((p) => p.presetId === selectedPresetId) || pairPresets[0],
    [presets, selectedPresetId, pairPresets]
  );

  const compiledSiteConfig: StandaloneSiteConfig | null = useMemo(() => {
    if (!activePreset || !activeCategory || !customConfig) return null;
    const imgs = [...presetImages];
    if (customConfig.customImages?.hero) {
      const idx = imgs.findIndex((i) => i.role === 'hero');
      const heroObj: StandaloneSiteImage = {
        src: customConfig.customImages.hero,
        alt: customConfig.businessName,
        role: 'hero',
      };
      if (idx >= 0) imgs[idx] = heroObj;
      else imgs.unshift(heroObj);
    }
    return {
      presetId: activePreset.presetId,
      presetName: activePreset.presetName,
      categoryId: activeCategory.id,
      categoryName: activeCategory.name,
      categorySlug: activeCategory.slug,
      groupName: activeCategory.groupName,
      industryFamily: activeCategory.industryFamily,
      design: activePreset.design,
      designLabel: activePreset.designLabel,
      layoutArchetype: activePreset.layoutArchetype,
      navStyle: activePreset.navStyle,
      heroStyle: activePreset.heroStyle,
      palette: {
        ...activePreset.palette,
        primary: customConfig.primaryColor || activePreset.palette.primary,
        accent: customConfig.accentColor || activePreset.palette.accent,
      },
      typography: activePreset.typography,
      businessName: customConfig.businessName,
      tagline: customConfig.tagline,
      description: customConfig.description,
      logoText: customConfig.logoText || customConfig.businessName,
      logoDataUrl: customConfig.logoDataUrl,
      phone: customConfig.phone,
      whatsapp: customConfig.whatsapp,
      email: customConfig.email,
      address: customConfig.address,
      mapsUrl: customConfig.mapsUrl,
      openingHours: customConfig.openingHours,
      primaryCtaLabel: activeCategory.primaryCtaLabel,
      secondaryCtaLabel: activeCategory.secondaryCtaLabel,
      features: activeCategory.features,
      includedPages: [...activeCategory.includedPages, ...(customConfig.extraPages || [])],
      complianceMode: activeCategory.complianceMode,
      complianceDisclaimer: activeCategory.complianceDisclaimer,
      socialLinks: customConfig.socialLinks,
      enabledSections: customConfig.enabledSections,
      items: customConfig.items,
      images: imgs,
    };
  }, [activePreset, activeCategory, customConfig, presetImages]);

  function selectCategory(catId: string) {
    setSelectedCategoryId(catId);
    setSelectedPresetId(`${catId}-a`);
  }

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>, target: 'logo' | 'hero') {
    const file = e.target.files?.[0];
    if (!file || !customConfig) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (target === 'logo') {
        setCustomConfig({ ...customConfig, logoDataUrl: dataUrl });
        toast.success('Custom logo applied');
      } else {
        setCustomConfig({
          ...customConfig,
          customImages: { ...customConfig.customImages, hero: dataUrl },
        });
        toast.success('Custom hero image applied');
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleExport(mode: 'disk' | 'zip' | 'github') {
    if (!activePreset || !customConfig) return;
    setExportBusy(true);
    try {
      if (mode === 'zip') {
        const res = await fetch('/api/factory/export', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            presetId: activePreset.presetId,
            customConfig,
            repoName: exportRepoName,
            mode: 'zip',
          }),
        });
        if (!res.ok) {
          const err = await res.json();
          toast.error(err.error || 'ZIP export failed');
          return;
        }
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${exportRepoName || activePreset.repoName}.zip`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Standalone ZIP downloaded');
        return;
      }

      const res = await fetch('/api/factory/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          presetId: activePreset.presetId,
          customConfig,
          repoName: exportRepoName,
          mode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Export failed');
        return;
      }
      setPublishResult(data);
      toast.success(
        mode === 'github'
          ? `GitHub status: ${data.status} (${data.repoName})`
          : `Exported independently to ${data.exportedPath}`
      );
    } finally {
      setExportBusy(false);
    }
  }

  const publishedCount = presets.filter((p) => p.publishInfo?.status === 'published').length;
  const imagedCount = presets.filter((p) => p.imageCount > 0).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Factory Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/20">
              <Factory className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold text-slate-900 leading-none">
                Business Website Factory
              </h1>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {categories.length} Categories • {presets.length} Presets • {imagedCount} Imaged •{' '}
                {publishedCount} Public Repos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/gallery"
              data-testid="nav-gallery"
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              <LayoutGrid className="h-4 w-4 text-indigo-600" />
              Visual Gallery (All 232)
            </Link>
            <Link
              href="/index-map"
              data-testid="nav-index-map"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <FolderGit2 className="h-4 w-4 text-indigo-600" />
              232 Repo &amp; Image Index
            </Link>
            {activePreset && (
              <Link
                href={`/preview/${activePreset.presetId}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Eye className="h-4 w-4" />
                Full Preview
              </Link>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-[1600px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 sm:p-6">
        {/* LEFT SIDEBAR: A. CATEGORY EXPLORER */}
        <aside className="lg:col-span-4 xl:col-span-3 flex flex-col bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden lg:h-[calc(100vh-110px)] lg:sticky lg:top-20">
          <div className="p-4 border-b border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                1. Category Explorer ({filteredCategories.length})
              </span>
            </div>
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search 116 categories..."
                data-testid="category-search"
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              data-testid="group-filter"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 font-medium"
            >
              <option value="all">All 15 Industry Groups (116)</option>
              {groups.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loading ? (
              <p className="p-6 text-xs text-slate-400 text-center">Loading 116 categories...</p>
            ) : (
              filteredCategories.map((cat) => {
                const active = cat.id === activeCategory?.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => selectCategory(cat.id)}
                    data-testid={`cat-${cat.id}`}
                    className={`w-full text-left px-4 py-3 transition cursor-pointer ${
                      active ? 'bg-indigo-50/90 border-l-4 border-l-indigo-600' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono font-bold text-indigo-600">
                        #{cat.id}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500">
                        2 Designs (A &amp; B)
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 mt-0.5">{cat.name}</p>
                    <p className="text-[11px] text-slate-500">{cat.groupName}</p>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* RIGHT WORKSPACE: DESIGN SELECTOR, CUSTOMIZER, LIVE PREVIEW & EXPORT */}
        <section className="lg:col-span-8 xl:col-span-9 space-y-5 min-w-0">
          {/* Workspace Navigation Tabs */}
          <div className="bg-white rounded-2xl border border-slate-200 p-2 flex flex-wrap items-center justify-between gap-2 shadow-xs">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setActiveWorkspaceTab('design')}
                data-testid="tab-design-selector"
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  activeWorkspaceTab === 'design'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                2. Design Selector (A / B)
              </button>
              <button
                type="button"
                onClick={() => setActiveWorkspaceTab('customize')}
                data-testid="tab-customizer"
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  activeWorkspaceTab === 'customize'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Palette className="h-3.5 w-3.5" />
                3. Business Info &amp; Customise
              </button>
              <button
                type="button"
                onClick={() => setActiveWorkspaceTab('export')}
                data-testid="tab-export"
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  activeWorkspaceTab === 'export'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Github className="h-3.5 w-3.5" />
                4. Export &amp; Public GitHub
              </button>
            </div>

            {activeCategory && (
              <div className="px-3 text-xs text-slate-600">
                Selected: <strong>#{activeCategory.id} {activeCategory.name}</strong>
              </div>
            )}
          </div>

          {/* TAB 1: DESIGN SELECTOR (A vs B) */}
          {activeWorkspaceTab === 'design' && activeCategory && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pairPresets.map((preset) => {
                  const isSelected = preset.presetId === activePreset?.presetId;
                  const thumb = preset.desktopScreenshotUrl || preset.heroImageUrl;
                  return (
                    <div
                      key={preset.presetId}
                      data-testid={`preset-card-${preset.presetId}`}
                      className={`rounded-2xl border bg-white overflow-hidden transition flex flex-col justify-between ${
                        isSelected
                          ? 'border-indigo-600 ring-2 ring-indigo-600/20 shadow-md'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <div className="h-48 bg-slate-100 relative overflow-hidden border-b border-slate-100">
                          {thumb ? (
                            <img
                              src={thumb}
                              alt={preset.presetName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div
                              className="w-full h-full flex items-center justify-center text-white font-bold text-lg"
                              style={{ backgroundColor: preset.palette.primary }}
                            >
                              {preset.presetName}
                            </div>
                          )}
                          <span
                            className={`absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-bold shadow-sm ${
                              preset.design === 'A'
                                ? 'bg-amber-50 text-amber-900 border border-amber-200'
                                : 'bg-indigo-600 text-white'
                            }`}
                          >
                            Design {preset.design} — {preset.designLabel}
                          </span>
                          <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-black/70 text-white text-[10px] font-mono">
                            {preset.imageCount} WebP images
                          </span>
                        </div>

                        <div className="p-4 space-y-3">
                          <div>
                            <h2 className="text-base font-bold text-slate-900">
                              {preset.presetName}
                            </h2>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Layout: <code>{preset.layoutArchetype}</code> • Fonts:{' '}
                              {preset.typography.displayFont} + {preset.typography.bodyFont}
                            </p>
                          </div>

                          {/* Palette Swatches */}
                          <div className="flex items-center gap-2 text-[11px] text-slate-500">
                            <span>Palette:</span>
                            {[
                              preset.palette.primary,
                              preset.palette.secondary,
                              preset.palette.accent,
                              preset.palette.surfaceAlt,
                            ].map((hex, i) => (
                              <span
                                key={i}
                                className="h-5 w-5 rounded-full border border-slate-200"
                                style={{ backgroundColor: hex }}
                                title={hex}
                              />
                            ))}
                          </div>

                          <div className="space-y-1">
                            <p className="text-[11px] font-semibold text-slate-600">
                              Included Pages: {preset.includedPages.join(' • ')}
                            </p>
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {preset.features.slice(0, 5).map((f) => (
                                <span
                                  key={f}
                                  className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-medium"
                                >
                                  {f}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="p-4 pt-0 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPresetId(preset.presetId);
                            setActiveWorkspaceTab('customize');
                          }}
                          className="flex-1 rounded-xl bg-indigo-600 text-white py-2 text-xs font-bold hover:bg-indigo-700 cursor-pointer"
                        >
                          {isSelected ? 'Customize Selected' : `Select Design ${preset.design}`}
                        </button>
                        <Link
                          href={`/preview/${preset.presetId}`}
                          target="_blank"
                          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Preview
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Live Embedded Preview below Design Selector */}
              {compiledSiteConfig && (
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-indigo-600" />
                      Live Interactive Preview — {activePreset?.presetName}
                    </span>
                    <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs">
                      <button
                        type="button"
                        onClick={() => setPreviewViewport('desktop')}
                        className={`px-2.5 py-1 rounded flex items-center gap-1 cursor-pointer ${
                          previewViewport === 'desktop' ? 'bg-white shadow-xs font-semibold' : ''
                        }`}
                      >
                        <Monitor className="h-3.5 w-3.5" /> Desktop
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewViewport('mobile')}
                        className={`px-2.5 py-1 rounded flex items-center gap-1 cursor-pointer ${
                          previewViewport === 'mobile' ? 'bg-white shadow-xs font-semibold' : ''
                        }`}
                      >
                        <Smartphone className="h-3.5 w-3.5" /> Mobile
                      </button>
                    </div>
                  </div>
                  <div className="bg-slate-200/70 p-3 flex justify-center overflow-x-auto">
                    <div
                      className={`bg-white shadow-xl overflow-hidden transition-all ${
                        previewViewport === 'mobile'
                          ? 'w-[390px] rounded-2xl border-2 border-slate-300'
                          : 'w-full rounded-lg'
                      }`}
                    >
                      <PresetSite config={compiledSiteConfig} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: BUSINESS INFO FORM & CUSTOMISER */}
          {activeWorkspaceTab === 'customize' && customConfig && compiledSiteConfig && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
                <h2 className="text-base font-bold text-slate-900">
                  Business Information &amp; Customisation
                </h2>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Business Name</label>
                    <input
                      value={customConfig.businessName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCustomConfig({ ...customConfig, businessName: val, logoText: val });
                        const slug = val
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, '-')
                          .replace(/(^-|-$)/g, '');
                        if (slug) setExportRepoName(`${slug}-website`);
                      }}
                      data-testid="custom-business-name"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Hero Headline / Tagline</label>
                    <input
                      value={customConfig.tagline}
                      onChange={(e) => setCustomConfig({ ...customConfig, tagline: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Business Description</label>
                    <textarea
                      rows={3}
                      value={customConfig.description}
                      onChange={(e) => setCustomConfig({ ...customConfig, description: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="font-semibold text-slate-600 block mb-1">Primary Color</label>
                      <input
                        type="color"
                        value={customConfig.primaryColor}
                        onChange={(e) =>
                          setCustomConfig({ ...customConfig, primaryColor: e.target.value })
                        }
                        className="h-9 w-full rounded-lg border border-slate-200 cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-600 block mb-1">Accent Color</label>
                      <input
                        type="color"
                        value={customConfig.accentColor}
                        onChange={(e) =>
                          setCustomConfig({ ...customConfig, accentColor: e.target.value })
                        }
                        className="h-9 w-full rounded-lg border border-slate-200 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="font-semibold text-slate-600 block mb-1">Upload Logo</label>
                      <label className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 py-2 cursor-pointer hover:bg-slate-50">
                        <Upload className="h-3.5 w-3.5" /> Logo File
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleImageUpload(e, 'logo')}
                        />
                      </label>
                    </div>
                    <div>
                      <label className="font-semibold text-slate-600 block mb-1">Replace Hero Image</label>
                      <label className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 py-2 cursor-pointer hover:bg-slate-50">
                        <Upload className="h-3.5 w-3.5" /> Hero Photo
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleImageUpload(e, 'hero')}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="font-semibold text-slate-600 block mb-1">Phone</label>
                      <input
                        value={customConfig.phone}
                        onChange={(e) => setCustomConfig({ ...customConfig, phone: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-600 block mb-1">WhatsApp</label>
                      <input
                        value={customConfig.whatsapp}
                        onChange={(e) => setCustomConfig({ ...customConfig, whatsapp: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="font-semibold text-slate-600 block mb-1">Email</label>
                      <input
                        value={customConfig.email}
                        onChange={(e) => setCustomConfig({ ...customConfig, email: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-600 block mb-1">Opening Hours</label>
                      <input
                        value={customConfig.openingHours}
                        onChange={(e) =>
                          setCustomConfig({ ...customConfig, openingHours: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3 py-2"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">
                      <MapPin className="inline h-3 w-3 mr-1" />
                      Address &amp; Google Maps Link
                    </label>
                    <input
                      value={customConfig.address}
                      onChange={(e) => setCustomConfig({ ...customConfig, address: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 mb-1.5"
                    />
                    <input
                      value={customConfig.mapsUrl}
                      onChange={(e) => setCustomConfig({ ...customConfig, mapsUrl: e.target.value })}
                      placeholder="https://maps.google.com/..."
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>

                  {/* Section Toggles */}
                  <div className="border-t border-slate-100 pt-3">
                    <p className="font-semibold text-slate-700 mb-2">Show / Hide Sections</p>
                    <div className="flex flex-wrap gap-2">
                      {(Object.keys(customConfig.enabledSections) as Array<
                        keyof BusinessCustomConfig['enabledSections']
                      >).map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() =>
                            setCustomConfig({
                              ...customConfig,
                              enabledSections: {
                                ...customConfig.enabledSections,
                                [sec]: !customConfig.enabledSections[sec],
                              },
                            })
                          }
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold capitalize cursor-pointer ${
                            customConfig.enabledSections[sec]
                              ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                              : 'bg-slate-50 border-slate-200 text-slate-400'
                          }`}
                        >
                          {sec}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Products / Services / Menu Editor */}
                  <div className="border-t border-slate-100 pt-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-slate-700">
                        Products / Services / Menu Items
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setCustomConfig({
                            ...customConfig,
                            items: [
                              ...customConfig.items,
                              {
                                title: 'New Offering',
                                subtitle: 'Describe your product or service',
                                priceOrMeta: '₹999',
                                category: 'Featured',
                              },
                            ],
                          })
                        }
                        className="text-indigo-600 font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Item
                      </button>
                    </div>
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {customConfig.items.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5"
                        >
                          <div className="flex gap-1.5">
                            <input
                              value={item.title}
                              onChange={(e) => {
                                const next = [...customConfig.items];
                                next[idx] = { ...item, title: e.target.value };
                                setCustomConfig({ ...customConfig, items: next });
                              }}
                              className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold"
                            />
                            <input
                              value={item.priceOrMeta}
                              onChange={(e) => {
                                const next = [...customConfig.items];
                                next[idx] = { ...item, priceOrMeta: e.target.value };
                                setCustomConfig({ ...customConfig, items: next });
                              }}
                              className="w-24 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const next = customConfig.items.filter((_, i) => i !== idx);
                                setCustomConfig({ ...customConfig, items: next });
                              }}
                              className="text-rose-500 p-1 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <input
                            value={item.subtitle}
                            onChange={(e) => {
                              const next = [...customConfig.items];
                              next[idx] = { ...item, subtitle: e.target.value };
                              setCustomConfig({ ...customConfig, items: next });
                            }}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Preview Pane */}
              <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between text-xs font-bold">
                  <span>Live Custom Preview</span>
                  <button
                    type="button"
                    onClick={() => setActiveWorkspaceTab('export')}
                    className="rounded-lg bg-indigo-600 text-white px-3 py-1.5 hover:bg-indigo-700 cursor-pointer"
                  >
                    Export / Publish →
                  </button>
                </div>
                <div className="max-h-[780px] overflow-y-auto">
                  <PresetSite config={compiledSiteConfig} />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: EXPORT & PUBLIC GITHUB PUBLISHING */}
          {activeWorkspaceTab === 'export' && activePreset && customConfig && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Export Independent Website &amp; Publish Public GitHub Repository
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Generates a completely independent Next.js + Tailwind CSS codebase with its own{' '}
                  <code>package.json</code>, WebP images, manifest, SEO routes, and{' '}
                  <code>README.md</code>. Changing this site never affects other customers.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Target Repository / Project Name
                  </label>
                  <input
                    value={exportRepoName}
                    onChange={(e) => setExportRepoName(e.target.value)}
                    data-testid="export-repo-name"
                    placeholder="edwins-new-restaurant-website"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono"
                  />
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1">
                  <p>
                    <strong>Base Preset:</strong> {activePreset.presetId.toUpperCase()} (
                    {activePreset.presetName})
                  </p>
                  <p>
                    <strong>Customer Brand:</strong> {customConfig.businessName}
                  </p>
                  <p>
                    <strong>Visibility Policy:</strong> Public GitHub Repository
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={exportBusy}
                  onClick={() => handleExport('zip')}
                  data-testid="export-zip-btn"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 text-white px-5 py-3 text-sm font-bold hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  Download Standalone .ZIP
                </button>
                <button
                  type="button"
                  disabled={exportBusy}
                  onClick={() => handleExport('disk')}
                  data-testid="export-disk-btn"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-800 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                >
                  Export Independent Folder
                </button>
                <button
                  type="button"
                  disabled={exportBusy}
                  onClick={() => handleExport('github')}
                  data-testid="export-github-btn"
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 text-white px-5 py-3 text-sm font-bold hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                >
                  <Github className="h-4 w-4" />
                  Create &amp; Push Customer Public Repo
                </button>
              </div>

              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 space-y-2 text-xs">
                <p className="font-bold text-indigo-900">
                  Automated App Integration (No 233-Repo Rate Limit)
                </p>
                <p className="text-indigo-800">
                  Pull this preset directly from the single public master monorepo or call the JSON/ZIP Bundle API:
                </p>
                <div className="space-y-1.5 font-mono text-[11px] bg-white rounded-xl border border-indigo-100 p-3 text-slate-800 overflow-x-auto">
                  <div>
                    <span className="text-slate-400"># Pull only this preset folder:</span>
                    <div>npx tiged edwinthomas-123/business-website-factory/{activePreset.websiteFolder} {exportRepoName || 'my-client-site'}</div>
                  </div>
                  <div>
                    <span className="text-slate-400"># Fetch JSON file bundle or ZIP programmatically:</span>
                    <div>GET /api/factory/preset/{activePreset.presetId}/bundle?format=json</div>
                  </div>
                  <div>
                    <span className="text-slate-400"># GitHub Monorepo Preset Folder:</span>
                    <div>
                      <a href={activePreset.repoUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-700 underline">
                        {activePreset.repoUrl}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {publishResult && (
                <div
                  data-testid="publish-result-card"
                  className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 space-y-2 text-xs"
                >
                  <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    Independent Project Ready ({publishResult.status})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <p><strong>Repository Name:</strong> <code>{publishResult.repoName}</code></p>
                    <p><strong>Visibility:</strong> {publishResult.visibility || 'public'}</p>
                    {publishResult.branch && <p><strong>Branch:</strong> {publishResult.branch}</p>}
                    {publishResult.commit && <p><strong>Latest Commit:</strong> <code>{publishResult.commit}</code></p>}
                    {publishResult.exportedPath && (
                      <p className="sm:col-span-2">
                        <strong>Local Folder:</strong> <code>{publishResult.exportedPath}</code>
                      </p>
                    )}
                    {publishResult.url && (
                      <p className="sm:col-span-2">
                        <strong>GitHub URL:</strong>{' '}
                        <a
                          href={publishResult.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-indigo-700 font-bold underline inline-flex items-center gap-1"
                        >
                          {publishResult.url} <ExternalLink className="h-3 w-3" />
                        </a>
                      </p>
                    )}
                    {publishResult.message && (
                      <p className="sm:col-span-2 text-amber-800">{publishResult.message}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
