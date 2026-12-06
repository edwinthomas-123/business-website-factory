'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ShoppingBag,
  Calendar,
  Calculator,
  FileText,
  AlertCircle,
  Send,
  Plus,
  Minus,
} from 'lucide-react';
import type { StandaloneSiteConfig, StandaloneSiteItem } from './site-types';

export function IndustryCatalogSection({
  config,
}: {
  config: StandaloneSiteConfig;
}) {
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(config.items.map((i) => i.category)))],
    [config.items]
  );
  const [selectedCat, setSelectedCat] = useState('All');
  const [enquiryList, setEnquiryList] = useState<Array<{ item: StandaloneSiteItem; qty: number }>>([]);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  const filtered =
    selectedCat === 'All'
      ? config.items
      : config.items.filter((i) => i.category === selectedCat);

  const isRetail = config.industryFamily === 'retail' || config.industryFamily === 'manufacturing';
  const isDesignB = config.design === 'B';

  function addEnquiry(item: StandaloneSiteItem) {
    setEnquiryList((prev) => {
      const idx = prev.findIndex((p) => p.item.title === item.title);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 };
        return copy;
      }
      return [...prev, { item, qty: 1 }];
    });
  }

  function adjustQty(title: string, delta: number) {
    setEnquiryList((prev) =>
      prev
        .map((p) => (p.item.title === title ? { ...p, qty: p.qty + delta } : p))
        .filter((p) => p.qty > 0)
    );
  }

  const sectionLabel =
    config.industryFamily === 'food'
      ? 'Curated Menu'
      : config.industryFamily === 'hospitality'
        ? 'Suites & Packages'
        : config.industryFamily === 'healthcare'
          ? 'Clinical Departments & Care'
          : config.industryFamily === 'education'
            ? 'Programs & Courses'
            : config.industryFamily === 'property'
              ? 'Featured Properties & Projects'
              : config.industryFamily === 'government'
                ? 'Public Services & Directories'
                : config.industryFamily === 'financial'
                  ? 'Advisory Solutions'
                  : 'Featured Offerings';

  return (
    <section
      id="catalog"
      className="py-16 sm:py-20 px-4 sm:px-8"
      style={{ backgroundColor: config.palette.surfaceAlt }}
    >
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: config.palette.accent }}
            >
              {config.categoryName}
            </span>
            <h2
              className="text-3xl sm:text-4xl font-bold tracking-tight"
              style={{
                fontFamily: `"${config.typography.displayFont}", serif`,
                color: config.palette.ink,
              }}
            >
              {sectionLabel}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Category filter">
            {categories.map((cat) => {
              const active = selectedCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCat(cat)}
                  className="px-4 py-2 text-xs font-semibold transition cursor-pointer"
                  style={{
                    borderRadius: isDesignB ? '9999px' : '4px',
                    backgroundColor: active ? config.palette.primary : config.palette.surface,
                    color: active ? '#FFFFFF' : config.palette.ink,
                    border: `1px solid ${active ? config.palette.primary : '#E2E8F0'}`,
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className={
            isDesignB
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5'
              : 'grid grid-cols-1 md:grid-cols-2 gap-6'
          }
        >
          {filtered.map((item, idx) => {
            const img = config.images.filter((i) => i.role !== 'hero')[idx % Math.max(1, config.images.filter((i) => i.role !== 'hero').length)];
            return (
              <article
                key={item.title}
                className="flex flex-col justify-between overflow-hidden transition hover:shadow-md"
                style={{
                  backgroundColor: config.palette.surface,
                  borderRadius: isDesignB ? '18px' : '6px',
                  border: '1px solid rgba(15,23,42,0.08)',
                }}
              >
                {img && (
                  <div className="h-44 w-full overflow-hidden bg-slate-100">
                    <img
                      src={img.src}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 hover:scale-105"
                    />
                  </div>
                )}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className="text-[11px] font-bold uppercase tracking-wider"
                        style={{ color: config.palette.accent }}
                      >
                        {item.category}
                      </span>
                      <span
                        className="text-sm font-bold shrink-0"
                        style={{ color: config.palette.primary }}
                      >
                        {item.priceOrMeta}
                      </span>
                    </div>
                    <h3
                      className="text-lg font-bold"
                      style={{
                        fontFamily: `"${config.typography.displayFont}", sans-serif`,
                        color: config.palette.ink,
                      }}
                    >
                      {item.title}
                    </h3>
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: config.palette.inkMuted }}
                    >
                      {item.subtitle}
                    </p>
                  </div>

                  {isRetail ? (
                    <button
                      type="button"
                      onClick={() => addEnquiry(item)}
                      className="w-full py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
                      style={{
                        borderRadius: isDesignB ? '12px' : '4px',
                        backgroundColor: config.palette.surfaceAlt,
                        color: config.palette.primary,
                        border: `1px solid ${config.palette.primary}30`,
                      }}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Add to Enquiry Bag
                    </button>
                  ) : (
                    <a
                      href="#action-panel"
                      className="inline-flex items-center gap-1.5 text-xs font-bold hover:underline"
                      style={{ color: config.palette.primary }}
                    >
                      {config.primaryCtaLabel} →
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Retail / Manufacturing Enquiry Cart Summary */}
        {isRetail && enquiryList.length > 0 && (
          <div
            className="p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            style={{
              backgroundColor: config.palette.surface,
              borderColor: config.palette.primary,
            }}
          >
            <div className="space-y-1.5">
              <p className="text-sm font-bold" style={{ color: config.palette.ink }}>
                Enquiry List ({enquiryList.reduce((a, b) => a + b.qty, 0)} items selected)
              </p>
              <div className="flex flex-wrap gap-2">
                {enquiryList.map((e) => (
                  <span
                    key={e.item.title}
                    className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs"
                  >
                    {e.item.title} (x{e.qty})
                    <button type="button" onClick={() => adjustQty(e.item.title, -1)} aria-label="Decrease">
                      <Minus className="h-3 w-3" />
                    </button>
                    <button type="button" onClick={() => adjustQty(e.item.title, 1)} aria-label="Increase">
                      <Plus className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSubmittedNotice('Enquiry summary attached! Complete your contact details below.');
                document.getElementById('action-panel')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-5 py-2.5 text-xs font-bold text-white rounded-lg shrink-0 cursor-pointer"
              style={{ backgroundColor: config.palette.primary }}
            >
              Proceed to Quote Request
            </button>
          </div>
        )}
        {submittedNotice && (
          <p className="text-xs font-semibold text-emerald-700">{submittedNotice}</p>
        )}
      </div>
    </section>
  );
}

export function IndustryInteractiveModule({
  config,
}: {
  config: StandaloneSiteConfig;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [dateOrTopic, setDateOrTopic] = useState('');
  const [notes, setNotes] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  // Financial Estimator state (for financial family)
  const [amount, setAmount] = useState(500000);
  const [months, setMonths] = useState(36);
  const rate = 9.5 / 12 / 100;
  const estMonthly = Math.round(
    (amount * rate * Math.pow(1 + rate, months)) / (Math.pow(1 + rate, months) - 1)
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError('Please enter your name and phone/email contact.');
      return;
    }
    setError('');
    setDone(true);
  }

  const formHeading =
    config.industryFamily === 'food'
      ? 'Reserve Your Table or Catering Slot'
      : config.industryFamily === 'hospitality'
        ? 'Check Room & Package Availability'
        : config.industryFamily === 'healthcare'
          ? 'Request a Clinic Appointment'
          : config.industryFamily === 'education'
            ? 'Admission & Program Enquiry'
            : config.industryFamily === 'manufacturing'
              ? 'Request Bulk / OEM Quotation'
              : config.industryFamily === 'financial'
                ? 'Schedule an Informational Consultation'
                : config.industryFamily === 'government'
                  ? 'Public Feedback & Citizen Desk'
                  : `Request ${config.primaryCtaLabel}`;

  return (
    <section
      id="action-panel"
      className="py-16 sm:py-20 px-4 sm:px-8"
      style={{ backgroundColor: config.palette.surface }}
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-5">
          <span
            className="text-xs font-bold uppercase tracking-widest"
            style={{ color: config.palette.accent }}
          >
            {config.designLabel}
          </span>
          <h2
            className="text-3xl font-bold tracking-tight"
            style={{
              fontFamily: `"${config.typography.displayFont}", serif`,
              color: config.palette.ink,
            }}
          >
            {formHeading}
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: config.palette.inkMuted }}>
            Reach {config.businessName} directly during {config.openingHours}. Every enquiry
            is validated before submission.
          </p>

          {config.industryFamily === 'financial' && (
            <div
              className="p-5 rounded-xl border space-y-4"
              style={{
                backgroundColor: config.palette.surfaceAlt,
                borderColor: '#CBD5E1',
              }}
            >
              <div className="flex items-center gap-2 font-bold text-sm" style={{ color: config.palette.primary }}>
                <Calculator className="h-4 w-4" />
                Illustrative Repayment Estimator
              </div>
              <div className="space-y-2 text-xs">
                <label className="block font-semibold">
                  Amount: ₹{amount.toLocaleString('en-IN')}
                </label>
                <input
                  type="range"
                  min={100000}
                  max={5000000}
                  step={50000}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full"
                />
                <label className="block font-semibold">Tenure: {months} months</label>
                <input
                  type="range"
                  min={12}
                  max={120}
                  step={6}
                  value={months}
                  onChange={(e) => setMonths(Number(e.target.value))}
                  className="w-full"
                />
                <p className="text-sm font-bold pt-1" style={{ color: config.palette.primary }}>
                  Indicative Monthly Estimate: ₹{estMonthly.toLocaleString('en-IN')}*
                </p>
              </div>
            </div>
          )}

          {config.industryFamily === 'government' && (
            <div
              className="p-5 rounded-xl border space-y-2.5"
              style={{
                backgroundColor: config.palette.surfaceAlt,
                borderColor: '#CBD5E1',
              }}
            >
              <div className="flex items-center gap-2 font-bold text-sm" style={{ color: config.palette.primary }}>
                <FileText className="h-4 w-4" />
                Public Notice &amp; Timings
              </div>
              <p className="text-xs leading-relaxed" style={{ color: config.palette.inkMuted }}>
                Public counter hours: {config.openingHours}. Do not share Aadhaar, passport, or
                confidential documents on public web templates.
              </p>
            </div>
          )}

          {config.complianceDisclaimer && (
            <div
              role="note"
              className="p-4 rounded-xl border border-amber-300 bg-amber-50 text-amber-950 text-xs flex gap-2.5"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
              <span>{config.complianceDisclaimer}</span>
            </div>
          )}
        </div>

        <div
          className="lg:col-span-7 p-6 sm:p-8 border"
          style={{
            backgroundColor: config.palette.surfaceAlt,
            borderRadius: config.design === 'B' ? '20px' : '8px',
            borderColor: 'rgba(15,23,42,0.1)',
          }}
        >
          {done ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="h-12 w-12 mx-auto text-emerald-600" />
              <h3 className="text-xl font-bold" style={{ color: config.palette.ink }}>
                Enquiry Recorded
              </h3>
              <p className="text-sm" style={{ color: config.palette.inkMuted }}>
                Thank you, {name}. {config.businessName} will respond via {phone}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setDone(false);
                  setName('');
                  setPhone('');
                  setNotes('');
                }}
                className="px-4 py-2 text-xs font-bold underline cursor-pointer"
                style={{ color: config.palette.primary }}
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: config.palette.ink }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    required
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: config.palette.ink }}>
                    Phone or Email *
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    required
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: config.palette.ink }}>
                  <Calendar className="inline h-3.5 w-3.5 mr-1" />
                  Preferred Date / Service Requirement
                </label>
                <input
                  type="text"
                  value={dateOrTopic}
                  onChange={(e) => setDateOrTopic(e.target.value)}
                  placeholder="e.g. This Friday 7:30 PM / Standard Package"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: config.palette.ink }}>
                  Details
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share non-sensitive details about your request..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2"
                />
              </div>

              {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white transition cursor-pointer"
                  style={{
                    backgroundColor: config.palette.primary,
                    borderRadius: config.design === 'B' ? '9999px' : '6px',
                  }}
                >
                  <Send className="h-4 w-4" />
                  Submit Enquiry
                </button>
                <a
                  href={`https://wa.me/${config.whatsapp.replace(/[^\d]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold border rounded-lg hover:bg-white transition"
                  style={{
                    borderColor: config.palette.primary,
                    color: config.palette.primary,
                  }}
                >
                  WhatsApp Direct
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
