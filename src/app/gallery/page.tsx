'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Eye,
  Factory,
  FolderGit2,
  Grid2x2,
  LayoutGrid,
  Monitor,
  Palette,
  Search,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import type { CategoryDefinition, WebsitePreset } from '@/registry/types';

type CatalogPreset = WebsitePreset & {
  imageCount: number;
  heroImageUrl: string | null;
  desktopScreenshotUrl: string | null;
  mobileScreenshotUrl: string | null;
};

type ViewMode = 'ab-cards' | 'live-wall';

function MiniWebsiteCard({
  preset,
  category,
  onQuickLive,
}: {
  preset: CatalogPreset;
  category: CategoryDefinition;
  onQuickLive: (presetId: string) => void;
}) {
  const brandName = preset.design === 'A' ? category.sampleBrandA : category.sampleBrandB;
  const tagline = preset.design === 'A' ? category.sampleTaglineA : category.sampleTaglineB;
  const isDark = preset.palette.isDarkHero;

  return (
    <div className="group flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-md hover:border-indigo-300 transition">
      {/* Mini Browser Chrome + Live Theme Preview */}
      <div
        className="relative overflow-hidden border-b border-slate-200"
        style={{ backgroundColor: preset.palette.surface }}
      >
        {/* Browser top strip */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 text-[10px] text-slate-300">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-400" />
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="ml-1.5 font-mono text-white font-semibold">
              {preset.presetId.toUpperCase()}
            </span>
          </div>
          <span
            className={`px-1.5 py-0.5 rounded font-semibold ${
              preset.design === 'A'
                ? 'bg-amber-500/20 text-amber-200'
                : 'bg-indigo-500/25 text-indigo-200'
            }`}
          >
            Design {preset.design} • {preset.designLabel}
          </span>
        </div>

        {/* Simulated Navbar matching preset palette & navStyle */}
        <div
          className="px-3.5 py-2 flex items-center justify-between border-b text-[10px]"
          style={{
            backgroundColor: isDark ? preset.palette.primary : preset.palette.surface,
            color: isDark ? '#ffffff' : preset.palette.ink,
            borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)',
          }}
        >
          <span className="font-bold truncate max-w-[140px]">{brandName}</span>
          <div className="flex items-center gap-2 opacity-80">
            <span className="hidden sm:inline">Home</span>
            <span className="hidden sm:inline">Catalog</span>
            <span
              className="px-2 py-0.5 rounded text-[9px] font-bold"
              style={{
                backgroundColor: preset.palette.accent,
                color: '#ffffff',
              }}
            >
              {category.primaryCtaLabel}
            </span>
          </div>
        </div>

        {/* Hero Visual */}
        <div className="relative h-44 w-full overflow-hidden">
          {preset.heroImageUrl ? (
            <img
              src={preset.heroImageUrl}
              alt={`${brandName} (${preset.presetId})`}
              loading="lazy"
              className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
            />
          ) : (
            <div
              className="h-full w-full flex items-center justify-center text-xs text-white/70"
              style={{ backgroundColor: preset.palette.primary }}
            >
              No Hero Image
            </div>
          )}

          {/* Theme Overlay */}
          <div
            className="absolute inset-0 flex flex-col justify-end p-3.5"
            style={{
              background: isDark
                ? `linear-gradient(to top, ${preset.palette.primary}ee 10%, ${preset.palette.primary}66 55%, transparent)`
                : `linear-gradient(to top, ${preset.palette.primary}e6 8%, rgba(15,23,42,0.35) 55%, transparent)`,
            }}
          >
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <span className="px-1.5 py-0.5 rounded bg-black/45 backdrop-blur-xs text-[9px] font-semibold text-white">
                {preset.layoutArchetype}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-black/45 backdrop-blur-xs text-[9px] text-white/90">
                {preset.heroStyle}
              </span>
            </div>
            <h4 className="text-sm font-extrabold text-white leading-tight line-clamp-1">
              {brandName}
            </h4>
            <p className="text-[11px] text-white/85 line-clamp-1 mt-0.5">{tagline}</p>
          </div>
        </div>
      </div>

      {/* Metadata + Actions */}
      <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600">
          <div className="flex items-center gap-1.5 min-w-0">
            <Palette className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span
              className="h-3.5 w-3.5 rounded-full border border-slate-200 shrink-0"
              style={{ backgroundColor: preset.palette.primary }}
              title={`Primary: ${preset.palette.primary}`}
            />
            <span
              className="h-3.5 w-3.5 rounded-full border border-slate-200 shrink-0"
              style={{ backgroundColor: preset.palette.accent }}
              title={`Accent: ${preset.palette.accent}`}
            />
            <span
              className="h-3.5 w-3.5 rounded-full border border-slate-200 shrink-0"
              style={{ backgroundColor: preset.palette.surface }}
              title={`Surface: ${preset.palette.surface}`}
            />
            <span className="truncate ml-1 font-medium text-slate-700">
              {preset.typography.displayFont}
            </span>
          </div>
          <span className="text-[10px] font-mono text-slate-400 shrink-0">
            {preset.imageCount} WebP
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onQuickLive(preset.presetId)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            Interactive View
          </button>
          <Link
            href={`/preview/${preset.presetId}`}
            target="_blank"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            title="Open Fullscreen Tab"
          >
            New Tab
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AllWebsitesGalleryPage() {
  const [categories, setCategories] = useState<CategoryDefinition[]>([]);
  const [presets, setPresets] = useState<CatalogPreset[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('ab-cards');
  const [liveWallPage, setLiveWallPage] = useState(1);

  // Quick interactive modal (single preset or A vs B split compare)
  const [modalMode, setModalMode] = useState<
    | { type: 'single'; presetId: string }
    | { type: 'compare'; categoryId: string }
    | null
  >(null);
  const [modalViewport, setModalViewport] = useState<'desktop' | 'mobile'>('desktop');

  useEffect(() => {
    fetch('/api/factory/catalog')
      .then((r) => r.json())
      .then((data) => {
        setCategories(data.categories || []);
        setPresets(data.presets || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const groups = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) map.set(c.groupId, c.groupName);
    return Array.from(map.entries());
  }, [categories]);

  const presetMap = useMemo(() => {
    const map = new Map<string, CatalogPreset>();
    for (const p of presets) map.set(p.presetId, p);
    return map;
  }, [presets]);

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories.filter((c) => {
      if (selectedGroup !== 'all' && c.groupId !== selectedGroup) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.id.includes(q) ||
        c.groupName.toLowerCase().includes(q) ||
        c.sampleBrandA.toLowerCase().includes(q) ||
        c.sampleBrandB.toLowerCase().includes(q)
      );
    });
  }, [categories, search, selectedGroup]);

  const filteredPresets = useMemo(() => {
    const allowedCatIds = new Set(filteredCategories.map((c) => c.id));
    return presets.filter((p) => allowedCatIds.has(p.categoryId));
  }, [presets, filteredCategories]);

  // For Live Interactive Wall: 8 real interactive iframes per page so browser stays responsive
  const WALL_PAGE_SIZE = 8;
  const totalWallPages = Math.max(1, Math.ceil(filteredPresets.length / WALL_PAGE_SIZE));
  const pagedWallPresets = useMemo(() => {
    const safePage = Math.min(liveWallPage, totalWallPages);
    const start = (safePage - 1) * WALL_PAGE_SIZE;
    return filteredPresets.slice(start, start + WALL_PAGE_SIZE);
  }, [filteredPresets, liveWallPage, totalWallPages]);

  useEffect(() => {
    setLiveWallPage(1);
  }, [search, selectedGroup, viewMode]);

  const activeCompareCategory =
    modalMode?.type === 'compare'
      ? categories.find((c) => c.id === modalMode.categoryId) || null
      : null;

  const activeSingleIndex =
    modalMode?.type === 'single'
      ? presets.findIndex((p) => p.presetId === modalMode.presetId)
      : -1;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Sticky Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Builder
            </Link>
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                <LayoutGrid className="h-4 w-4" />
              </div>
              <div>
                <h1 className="text-base font-extrabold text-slate-900 leading-tight">
                  All {presets.length} Website Designs — Local Visual Showcase
                </h1>
                <p className="text-[11px] text-slate-500">
                  Showing {filteredCategories.length} categories ({filteredPresets.length} designs) • Hosted locally in one place
                </p>
              </div>
            </div>
          </div>

          {/* Search, Group Filter, Mode Switch */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search category, brand, ID..."
                className="pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white w-56 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white font-medium"
            >
              <option value="all">All 15 Groups ({categories.length})</option>
              {groups.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>

            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('ab-cards')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  viewMode === 'ab-cards'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Grid2x2 className="h-3.5 w-3.5" /> Visual Cards (All 232)
              </button>
              <button
                type="button"
                onClick={() => setViewMode('live-wall')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  viewMode === 'live-wall'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" /> Live Interactive Wall
              </button>
            </div>

            <Link
              href="/index-map"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <FolderGit2 className="h-3.5 w-3.5 text-indigo-600" /> Table Index
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 sm:p-6">
        {loading ? (
          <div className="py-24 text-center text-sm text-slate-500">
            Loading all 116 categories and 232 website designs...
          </div>
        ) : viewMode === 'ab-cards' ? (
          <div className="space-y-6">
            {filteredCategories.map((cat) => {
              const presetA = presetMap.get(`${cat.id}-a`);
              const presetB = presetMap.get(`${cat.id}-b`);
              if (!presetA || !presetB) return null;

              return (
                <section
                  key={cat.id}
                  className="rounded-3xl border border-slate-200 bg-white/80 p-4 sm:p-5 shadow-xs space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-mono text-xs font-bold">
                          #{cat.id}
                        </span>
                        <h2 className="text-base font-extrabold text-slate-900">{cat.name}</h2>
                        <span className="text-xs text-slate-400">•</span>
                        <span className="text-xs font-medium text-slate-500">{cat.groupName}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{cat.summary}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setModalMode({ type: 'compare', categoryId: cat.id })}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 shrink-0 cursor-pointer"
                    >
                      <Columns2 className="h-3.5 w-3.5" />
                      Compare A vs B Live
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <MiniWebsiteCard
                      preset={presetA}
                      category={cat}
                      onQuickLive={(id) => setModalMode({ type: 'single', presetId: id })}
                    />
                    <MiniWebsiteCard
                      preset={presetB}
                      category={cat}
                      onQuickLive={(id) => setModalMode({ type: 'single', presetId: id })}
                    />
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Live Wall Pagination Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <div className="text-xs text-slate-600">
                Live Interactive Iframes — Page <strong>{liveWallPage}</strong> of{' '}
                <strong>{totalWallPages}</strong> ({pagedWallPresets.length} scrollable websites
                loaded live on this screen)
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={liveWallPage <= 1}
                  onClick={() => setLiveWallPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Prev 8
                </button>
                <button
                  type="button"
                  disabled={liveWallPage >= totalWallPages}
                  onClick={() => setLiveWallPage((p) => Math.min(totalWallPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                >
                  Next 8 <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* 2-Column Live Iframe Wall */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {pagedWallPresets.map((p) => (
                <div
                  key={p.presetId}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs flex flex-col"
                >
                  <div className="px-4 py-2.5 bg-slate-900 text-white flex items-center justify-between gap-2 text-xs">
                    <div className="truncate">
                      <span className="font-mono font-bold text-indigo-300 mr-2">
                        {p.presetId.toUpperCase()}
                      </span>
                      <span className="font-semibold">{p.categoryName}</span>
                      <span className="text-slate-400 ml-2">({p.designLabel})</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setModalMode({ type: 'single', presetId: p.presetId })}
                        className="rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold hover:bg-indigo-500 cursor-pointer"
                      >
                        Expand
                      </button>
                      <Link
                        href={`/preview/${p.presetId}`}
                        target="_blank"
                        className="rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold hover:bg-slate-700"
                      >
                        Full Tab
                      </Link>
                    </div>
                  </div>
                  <div className="relative h-[480px] w-full bg-white overflow-hidden">
                    <iframe
                      src={`/preview/${p.presetId}?embed=1`}
                      title={p.presetName}
                      className="w-[1440px] h-[960px] origin-top-left border-0"
                      style={{ transform: 'scale(0.5)', width: '200%', height: '200%' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Interactive Modal (Single Expand OR Side-by-Side A vs B Live) */}
      {modalMode && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex flex-col">
          <div className="bg-slate-950 text-white border-b border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <Factory className="h-4 w-4 text-indigo-400" />
              {modalMode.type === 'compare' && activeCompareCategory ? (
                <span className="font-bold">
                  Live A vs B Comparison — #{activeCompareCategory.id}{' '}
                  {activeCompareCategory.name}
                </span>
              ) : modalMode.type === 'single' && activeSingleIndex >= 0 ? (
                <span className="font-bold">
                  Live Interactive Preview — {presets[activeSingleIndex].presetId.toUpperCase()} •{' '}
                  {presets[activeSingleIndex].categoryName} (
                  {presets[activeSingleIndex].designLabel})
                </span>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              {modalMode.type === 'single' && activeSingleIndex >= 0 && (
                <>
                  <button
                    type="button"
                    disabled={activeSingleIndex <= 0}
                    onClick={() =>
                      setModalMode({
                        type: 'single',
                        presetId: presets[activeSingleIndex - 1].presetId,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Prev
                  </button>
                  <button
                    type="button"
                    disabled={activeSingleIndex >= presets.length - 1}
                    onClick={() =>
                      setModalMode({
                        type: 'single',
                        presetId: presets[activeSingleIndex + 1].presetId,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
                  >
                    Next <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </>
              )}

              {modalMode.type === 'single' && (
                <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setModalViewport('desktop')}
                    className={`px-2 py-1 rounded flex items-center gap-1 cursor-pointer ${
                      modalViewport === 'desktop' ? 'bg-indigo-600 text-white' : 'text-slate-300'
                    }`}
                  >
                    <Monitor className="h-3 w-3" /> Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalViewport('mobile')}
                    className={`px-2 py-1 rounded flex items-center gap-1 cursor-pointer ${
                      modalViewport === 'mobile' ? 'bg-indigo-600 text-white' : 'text-slate-300'
                    }`}
                  >
                    <Smartphone className="h-3 w-3" /> Mobile
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 font-semibold hover:bg-rose-500 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" /> Close
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-hidden p-3 flex justify-center">
            {modalMode.type === 'compare' && activeCompareCategory ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 w-full h-full">
                {(['a', 'b'] as const).map((variant) => {
                  const id = `${activeCompareCategory.id}-${variant}`;
                  return (
                    <div
                      key={id}
                      className="rounded-xl overflow-hidden border border-slate-700 bg-white flex flex-col"
                    >
                      <div className="px-3 py-1.5 bg-slate-900 text-white text-xs flex items-center justify-between">
                        <span className="font-semibold">
                          Design {variant.toUpperCase()} ({id.toUpperCase()})
                        </span>
                        <Link
                          href={`/preview/${id}`}
                          target="_blank"
                          className="text-indigo-300 hover:underline"
                        >
                          Open Full Tab ↗
                        </Link>
                      </div>
                      <iframe
                        src={`/preview/${id}?embed=1`}
                        title={id}
                        className="w-full flex-1 border-0 bg-white"
                      />
                    </div>
                  );
                })}
              </div>
            ) : modalMode.type === 'single' ? (
              <div
                className={`h-full bg-white shadow-2xl overflow-hidden transition-all ${
                  modalViewport === 'mobile'
                    ? 'w-[390px] rounded-3xl border-4 border-slate-700'
                    : 'w-full rounded-xl'
                }`}
              >
                <iframe
                  src={`/preview/${modalMode.presetId}?embed=1`}
                  title={modalMode.presetId}
                  className="w-full h-full border-0"
                />
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
