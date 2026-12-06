'use client';

import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Clock,
  Mail,
  Menu,
  X,
  Star,
  ChevronDown,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react';
import type { StandaloneSiteConfig } from './site-types';
import { IndustryCatalogSection, IndustryInteractiveModule } from './IndustryWidgets';

export function PresetSite({ config }: { config: StandaloneSiteConfig }) {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const heroImg =
    config.images.find((i) => i.role === 'hero') || config.images[0];
  const supportingImgs = config.images.filter((i) => i.role !== 'hero');
  const isDesignB = config.design === 'B';

  const faqs = [
    {
      q: `What are ${config.businessName}'s operating hours?`,
      a: `We are open ${config.openingHours}. Walk-ins and scheduled enquiries are welcome at ${config.address}.`,
    },
    {
      q: `How do I request ${config.primaryCtaLabel.toLowerCase()}?`,
      a: `Use the online enquiry form on this page or message us directly on WhatsApp (${config.whatsapp}) for rapid confirmation.`,
    },
    {
      q: `What services does ${config.businessName} specialize in?`,
      a: `${config.categoryName} — including ${config.features.slice(0, 4).join(', ')}.`,
    },
  ];

  const testimonials = [
    {
      author: 'Karthik Subramanian',
      role: 'Verified Client',
      quote: `${config.businessName} sets a remarkable standard in ${config.categoryName.toLowerCase()}. Clear communication and consistent quality.`,
    },
    {
      author: 'Meera Krishnan',
      role: 'Regular Customer',
      quote: `Dependable team, transparent pricing, and effortless coordination from first enquiry to completion.`,
    },
  ];

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        backgroundColor: config.palette.surface,
        color: config.palette.ink,
        fontFamily: `"${config.typography.bodyFont}", system-ui, sans-serif`,
      }}
    >
      {/* NAVIGATION — Distinct structure for Design A vs Design B */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          backgroundColor: `${config.palette.surface}F2`,
          borderColor: 'rgba(15,23,42,0.08)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          {config.navStyle === 'centered-serif' ? (
            <>
              <nav className="hidden md:flex items-center gap-6 text-xs font-semibold uppercase tracking-wider">
                <a href="#about" className="hover:opacity-75">About</a>
                <a href="#catalog" className="hover:opacity-75">Offerings</a>
              </nav>
              <a href="#top" className="flex items-center gap-2.5">
                {config.logoDataUrl ? (
                  <img src={config.logoDataUrl} alt={config.businessName} className="h-8 w-8 rounded object-cover" />
                ) : (
                  <span
                    className="h-8 w-8 flex items-center justify-center text-xs font-bold text-white"
                    style={{ backgroundColor: config.palette.primary, borderRadius: '4px' }}
                  >
                    {config.logoText.slice(0, 2).toUpperCase()}
                  </span>
                )}
                <span
                  className="text-lg font-bold tracking-tight"
                  style={{ fontFamily: `"${config.typography.displayFont}", serif` }}
                >
                  {config.businessName}
                </span>
              </a>
              <div className="hidden md:flex items-center gap-5 text-xs font-semibold">
                <a href="#gallery" className="hover:opacity-75 uppercase tracking-wider">Gallery</a>
                <a
                  href="#action-panel"
                  className="px-4 py-2 text-white"
                  style={{ backgroundColor: config.palette.primary, borderRadius: '4px' }}
                >
                  {config.primaryCtaLabel}
                </a>
              </div>
            </>
          ) : (
            <>
              <a href="#top" className="flex items-center gap-2.5">
                {config.logoDataUrl ? (
                  <img src={config.logoDataUrl} alt={config.businessName} className="h-9 w-9 rounded-xl object-cover" />
                ) : (
                  <span
                    className="h-9 w-9 flex items-center justify-center text-xs font-extrabold text-white"
                    style={{
                      backgroundColor: config.palette.primary,
                      borderRadius: isDesignB ? '12px' : '4px',
                    }}
                  >
                    {config.logoText.slice(0, 2).toUpperCase()}
                  </span>
                )}
                <div>
                  <span
                    className="text-base sm:text-lg font-bold tracking-tight block leading-none"
                    style={{ fontFamily: `"${config.typography.displayFont}", sans-serif` }}
                  >
                    {config.businessName}
                  </span>
                  <span className="text-[10px] tracking-wider uppercase" style={{ color: config.palette.inkMuted }}>
                    {config.categoryName}
                  </span>
                </div>
              </a>

              <nav
                aria-label="Primary navigation"
                className={`hidden md:flex items-center gap-6 text-sm font-medium ${
                  config.navStyle === 'utility-pill'
                    ? 'rounded-full px-5 py-1.5 bg-slate-100/80'
                    : ''
                }`}
              >
                <a href="#about" className="hover:opacity-75">About</a>
                <a href="#catalog" className="hover:opacity-75">{config.includedPages[1] || 'Services'}</a>
                <a href="#gallery" className="hover:opacity-75">Gallery</a>
                <a href="#faq" className="hover:opacity-75">FAQs</a>
                <a href="#contact" className="hover:opacity-75">Contact</a>
              </nav>

              <div className="hidden md:flex items-center gap-3">
                <a
                  href={`tel:${config.phone}`}
                  className="text-xs font-semibold flex items-center gap-1"
                  style={{ color: config.palette.inkMuted }}
                >
                  <Phone className="h-3.5 w-3.5" />
                  {config.phone}
                </a>
                <a
                  href="#action-panel"
                  className="px-4 py-2 text-xs font-bold text-white transition hover:opacity-90"
                  style={{
                    backgroundColor: config.palette.primary,
                    borderRadius: isDesignB ? '9999px' : '4px',
                  }}
                >
                  {config.primaryCtaLabel}
                </a>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileMenu(!mobileMenu)}
            className="md:hidden p-2 rounded-lg border border-slate-200"
            aria-label="Toggle Menu"
          >
            {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenu && (
          <div className="md:hidden border-t px-4 py-3 space-y-2 bg-white text-sm font-medium">
            <a href="#about" onClick={() => setMobileMenu(false)} className="block py-1.5">About</a>
            <a href="#catalog" onClick={() => setMobileMenu(false)} className="block py-1.5">Offerings</a>
            <a href="#gallery" onClick={() => setMobileMenu(false)} className="block py-1.5">Gallery</a>
            <a href="#action-panel" onClick={() => setMobileMenu(false)} className="block py-1.5 font-bold" style={{ color: config.palette.primary }}>
              {config.primaryCtaLabel}
            </a>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* HERO SECTION — Distinct Hero Compositions */}
        {config.enabledSections.hero && (
          <section
            className="relative overflow-hidden py-14 sm:py-24 px-4 sm:px-8"
            style={{
              backgroundColor: config.palette.isDarkHero
                ? config.palette.secondary
                : config.palette.surface,
              color: config.palette.isDarkHero ? '#FFFFFF' : config.palette.ink,
            }}
          >
            {config.heroStyle === 'bento-showcase' ? (
              <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6 space-y-6">
                  <span
                    className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: `${config.palette.accent}22`,
                      color: config.palette.isDarkHero ? '#FDE68A' : config.palette.primary,
                    }}
                  >
                    {config.groupName} • {config.presetName}
                  </span>
                  <h1
                    className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]"
                    style={{ fontFamily: `"${config.typography.displayFont}", sans-serif` }}
                  >
                    {config.tagline}
                  </h1>
                  <p className="text-base sm:text-lg opacity-85 max-w-xl leading-relaxed">
                    {config.description}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <a
                      href="#action-panel"
                      className="px-6 py-3.5 text-sm font-bold text-white rounded-full inline-flex items-center gap-2"
                      style={{ backgroundColor: config.palette.primary }}
                    >
                      {config.primaryCtaLabel} <ArrowUpRight className="h-4 w-4" />
                    </a>
                    <a
                      href="#catalog"
                      className="px-6 py-3.5 text-sm font-semibold rounded-full border"
                      style={{
                        borderColor: config.palette.isDarkHero ? 'rgba(255,255,255,0.3)' : 'rgba(15,23,42,0.2)',
                      }}
                    >
                      {config.secondaryCtaLabel}
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-6 grid grid-cols-2 gap-3">
                  {heroImg && (
                    <div className="col-span-2 h-64 sm:h-72 rounded-2xl overflow-hidden shadow-xl">
                      <img src={heroImg.src} alt={heroImg.alt} className="w-full h-full object-cover" />
                    </div>
                  )}
                  {supportingImgs.slice(0, 2).map((im, idx) => (
                    <div key={idx} className="h-36 sm:h-40 rounded-2xl overflow-hidden shadow-md">
                      <img src={im.src} alt={im.alt} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            ) : config.heroStyle === 'spotlight-dark' || config.heroStyle === 'full-bleed-serif' ? (
              <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-7 space-y-6">
                  <p
                    className="text-xs font-bold uppercase tracking-[0.2em]"
                    style={{ color: config.palette.accent }}
                  >
                    {config.businessName} — {config.categoryName}
                  </p>
                  <h1
                    className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight"
                    style={{ fontFamily: `"${config.typography.displayFont}", serif` }}
                  >
                    {config.tagline}
                  </h1>
                  <p className="text-base sm:text-lg opacity-85 max-w-2xl leading-relaxed">
                    {config.description}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href="#action-panel"
                      className="px-6 py-3.5 text-sm font-bold text-white"
                      style={{
                        backgroundColor: config.palette.primary,
                        borderRadius: isDesignB ? '9999px' : '4px',
                      }}
                    >
                      {config.primaryCtaLabel}
                    </a>
                    <a
                      href="#catalog"
                      className="px-6 py-3.5 text-sm font-semibold border"
                      style={{
                        borderRadius: isDesignB ? '9999px' : '4px',
                        borderColor: config.palette.isDarkHero ? 'rgba(255,255,255,0.35)' : 'rgba(15,23,42,0.2)',
                      }}
                    >
                      {config.secondaryCtaLabel}
                    </a>
                  </div>
                </div>
                <div className="lg:col-span-5">
                  {heroImg && (
                    <div
                      className="aspect-[4/5] overflow-hidden shadow-2xl"
                      style={{ borderRadius: isDesignB ? '24px' : '6px' }}
                    >
                      <img src={heroImg.src} alt={heroImg.alt} className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* framed-editorial / collage-split / civic-banner */
              <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-6 space-y-6">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest" style={{ color: config.palette.accent }}>
                    <ShieldCheck className="h-4 w-4" />
                    {config.categoryName}
                  </div>
                  <h1
                    className="text-4xl sm:text-5xl font-bold leading-[1.12]"
                    style={{ fontFamily: `"${config.typography.displayFont}", serif` }}
                  >
                    {config.tagline}
                  </h1>
                  <p className="text-base opacity-85 leading-relaxed">{config.description}</p>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href="#action-panel"
                      className="px-6 py-3 text-sm font-bold text-white"
                      style={{
                        backgroundColor: config.palette.primary,
                        borderRadius: isDesignB ? '14px' : '4px',
                      }}
                    >
                      {config.primaryCtaLabel}
                    </a>
                    <a
                      href="#catalog"
                      className="px-6 py-3 text-sm font-semibold border"
                      style={{
                        borderRadius: isDesignB ? '14px' : '4px',
                        borderColor: config.palette.isDarkHero ? 'rgba(255,255,255,0.3)' : 'rgba(15,23,42,0.2)',
                      }}
                    >
                      {config.secondaryCtaLabel}
                    </a>
                  </div>
                </div>
                <div className="lg:col-span-6">
                  {heroImg && (
                    <div
                      className="aspect-[16/10] overflow-hidden shadow-xl border"
                      style={{
                        borderRadius: isDesignB ? '20px' : '6px',
                        borderColor: 'rgba(15,23,42,0.1)',
                      }}
                    >
                      <img src={heroImg.src} alt={heroImg.alt} className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ABOUT & INDUSTRY HIGHLIGHTS */}
        {config.enabledSections.about && (
          <section id="about" className="py-16 px-4 sm:px-8 max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5">
                {supportingImgs[0] && (
                  <div
                    className="aspect-[4/3] overflow-hidden shadow-md"
                    style={{ borderRadius: isDesignB ? '20px' : '6px' }}
                  >
                    <img
                      src={supportingImgs[0].src}
                      alt={supportingImgs[0].alt}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
              <div className="lg:col-span-7 space-y-5">
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: config.palette.accent }}>
                  About {config.businessName}
                </span>
                <h2
                  className="text-3xl font-bold"
                  style={{ fontFamily: `"${config.typography.displayFont}", serif` }}
                >
                  Standards &amp; Craft at {config.businessName}
                </h2>
                <p className="text-base leading-relaxed" style={{ color: config.palette.inkMuted }}>
                  {config.description} Visit us at {config.address} during {config.openingHours}.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                  {config.features.map((feat) => (
                    <div
                      key={feat}
                      className="p-3 border text-xs font-semibold"
                      style={{
                        backgroundColor: config.palette.surfaceAlt,
                        borderRadius: isDesignB ? '12px' : '4px',
                        borderColor: 'rgba(15,23,42,0.08)',
                      }}
                    >
                      {feat}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* INDUSTRY CATALOG / MENU / ROOMS / DEPARTMENTS / LISTINGS */}
        {config.enabledSections.catalog && <IndustryCatalogSection config={config} />}

        {/* GALLERY */}
        {config.enabledSections.gallery && supportingImgs.length > 0 && (
          <section id="gallery" className="py-16 px-4 sm:px-8 max-w-7xl mx-auto space-y-8">
            <div className="flex items-end justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: config.palette.accent }}>
                  Visual Showcase
                </span>
                <h2
                  className="text-3xl font-bold mt-1"
                  style={{ fontFamily: `"${config.typography.displayFont}", serif` }}
                >
                  Inside {config.businessName}
                </h2>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {supportingImgs.slice(0, 4).map((im, i) => (
                <div
                  key={i}
                  className="h-56 overflow-hidden bg-slate-100"
                  style={{ borderRadius: isDesignB ? '18px' : '6px' }}
                >
                  <img
                    src={im.src}
                    alt={im.alt}
                    loading="lazy"
                    className="w-full h-full object-cover hover:scale-105 transition duration-500"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TESTIMONIALS */}
        {config.enabledSections.testimonials && (
          <section
            className="py-16 px-4 sm:px-8"
            style={{ backgroundColor: config.palette.surfaceAlt }}
          >
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
              {testimonials.map((tm) => (
                <blockquote
                  key={tm.author}
                  className="p-6 border space-y-3"
                  style={{
                    backgroundColor: config.palette.surface,
                    borderRadius: isDesignB ? '18px' : '6px',
                    borderColor: 'rgba(15,23,42,0.08)',
                  }}
                >
                  <div className="flex gap-1 text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: config.palette.ink }}>
                    &ldquo;{tm.quote}&rdquo;
                  </p>
                  <footer className="text-xs font-bold" style={{ color: config.palette.primary }}>
                    {tm.author} <span className="font-normal text-slate-500">— {tm.role}</span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </section>
        )}

        {/* INTERACTIVE ACTION PANEL */}
        {config.enabledSections.contact && <IndustryInteractiveModule config={config} />}

        {/* FAQs */}
        {config.enabledSections.faq && (
          <section id="faq" className="py-14 px-4 sm:px-8 max-w-4xl mx-auto space-y-6">
            <h2
              className="text-2xl sm:text-3xl font-bold text-center"
              style={{ fontFamily: `"${config.typography.displayFont}", serif` }}
            >
              Frequently Asked Questions
            </h2>
            <div className="space-y-2.5">
              {faqs.map((f, idx) => (
                <div
                  key={f.q}
                  className="border rounded-xl overflow-hidden"
                  style={{ borderColor: 'rgba(15,23,42,0.1)' }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full px-5 py-4 text-left text-sm font-semibold flex items-center justify-between cursor-pointer"
                  >
                    <span>{f.q}</span>
                    <ChevronDown className={`h-4 w-4 transition ${openFaq === idx ? 'rotate-180' : ''}`} />
                  </button>
                  {openFaq === idx && (
                    <div className="px-5 pb-4 text-sm" style={{ color: config.palette.inkMuted }}>
                      {f.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* FOOTER */}
      <footer
        id="contact"
        className="py-12 px-4 sm:px-8 text-white"
        style={{ backgroundColor: config.palette.secondary }}
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
          <div className="space-y-2">
            <p className="text-lg font-bold" style={{ fontFamily: `"${config.typography.displayFont}", serif` }}>
              {config.businessName}
            </p>
            <p className="text-xs text-white/75 leading-relaxed">{config.description}</p>
          </div>
          <div className="space-y-2 text-xs text-white/85">
            <p className="font-bold uppercase tracking-wider text-white">Contact &amp; Location</p>
            <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 shrink-0" /> {config.address}</p>
            <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 shrink-0" /> {config.phone}</p>
            <p className="flex items-center gap-2"><Mail className="h-3.5 w-3.5 shrink-0" /> {config.email}</p>
            <p className="flex items-center gap-2"><Clock className="h-3.5 w-3.5 shrink-0" /> {config.openingHours}</p>
          </div>
          <div className="space-y-2 text-xs text-white/85">
            <p className="font-bold uppercase tracking-wider text-white">Included Pages</p>
            <div className="flex flex-wrap gap-2">
              {config.includedPages.map((p) => (
                <span key={p} className="rounded bg-white/10 px-2.5 py-1">
                  {p}
                </span>
              ))}
            </div>
            <p className="pt-3 text-[11px] text-white/60">
              Preset {config.presetId.toUpperCase()} • {config.designLabel}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
