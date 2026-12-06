'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, FolderOpen, LayoutGrid, Search, Eye } from 'lucide-react';

interface CatalogPresetRow {
  serial: number;
  presetId: string;
  presetName: string;
  categoryId: string;
  categoryName: string;
  groupName: string;
  design: 'A' | 'B';
  repoName: string;
  repoUrl: string;
  websiteFolder: string;
  imageFolder: string;
  manifestPath: string;
  imageCount: number;
  publishInfo: { status: string; url: string; commit?: string } | null;
  qcInfo: { buildPassed: boolean; testsPassed: boolean; statusLabel: string } | null;
}

export default function IndexMappingPage() {
  const [presets, setPresets] = useState<CatalogPresetRow[]>([]);
  const [search, setSearch] = useState('');
  const [designFilter, setDesignFilter] = useState<'ALL' | 'A' | 'B'>('ALL');

  useEffect(() => {
    fetch('/api/factory/catalog')
      .then((r) => r.json())
      .then((d) => setPresets(d.presets || []));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return presets.filter((p) => {
      if (designFilter !== 'ALL' && p.design !== designFilter) return false;
      if (!q) return true;
      return (
        p.categoryName.toLowerCase().includes(q) ||
        p.presetId.toLowerCase().includes(q) ||
        p.repoName.toLowerCase().includes(q) ||
        p.groupName.toLowerCase().includes(q)
      );
    });
  }, [presets, search, designFilter]);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Dashboard
            </Link>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Visual Gallery
            </Link>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                232-Preset Website → GitHub → Image Folder Index
              </h1>
              <p className="text-xs text-slate-500">
                Showing {filtered.length} of {presets.length} presets across 116 business categories
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search category, repo, ID..."
                className="pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <select
              value={designFilter}
              onChange={(e) => setDesignFilter(e.target.value as 'ALL' | 'A' | 'B')}
              className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white"
            >
              <option value="ALL">All Designs (A &amp; B)</option>
              <option value="A">Design A Only</option>
              <option value="B">Design B Only</option>
            </select>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 uppercase text-slate-500">
              <tr>
                <th className="px-3 py-3">#</th>
                <th className="px-3 py-3">Preset ID</th>
                <th className="px-3 py-3">Business Category</th>
                <th className="px-3 py-3">Design</th>
                <th className="px-3 py-3">GitHub Repository</th>
                <th className="px-3 py-3">Website Source Folder</th>
                <th className="px-3 py-3">Image Folder</th>
                <th className="px-3 py-3">Images</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.presetId} className="hover:bg-slate-50/70">
                  <td className="px-3 py-2.5 font-mono text-slate-400">{p.serial}</td>
                  <td className="px-3 py-2.5 font-mono font-bold text-indigo-700">
                    {p.presetId.toUpperCase()}
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-slate-900">
                    {p.categoryName}
                    <div className="text-[10px] font-normal text-slate-500">{p.groupName}</div>
                  </td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        p.design === 'A'
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                      }`}
                    >
                      Design {p.design}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[11px]">
                    <a
                      href={p.publishInfo?.status === 'published' ? p.publishInfo.url : p.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-700 hover:underline inline-flex items-center gap-1"
                    >
                      {p.publishInfo?.status === 'published' ? p.repoName : `presets/${p.presetId}`} <ExternalLink className="h-3 w-3" />
                    </a>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-slate-500">
                    {p.websiteFolder}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-slate-500 flex items-center gap-1">
                    <FolderOpen className="h-3 w-3 text-slate-400 shrink-0" />
                    {p.imageFolder}
                  </td>
                  <td className="px-3 py-2.5 font-semibold">
                    {p.imageCount} WebP
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">
                      {p.publishInfo?.status === 'published'
                        ? 'Public Repo Verified'
                        : p.qcInfo?.testsPassed
                          ? 'QC Passed'
                          : 'Local Ready'}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <Link
                      href={`/preview/${p.presetId}`}
                      className="inline-flex items-center gap-1 text-indigo-600 font-semibold hover:underline"
                    >
                      <Eye className="h-3 w-3" /> Preview
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
