import { useState, useMemo, useEffect } from 'react';
import {
  certificationsDataList,
  ISSUER_FILTERS,
  CERTIFICATION_CATEGORIES,
  GOOGLE_CLOUD_PUBLIC_PROFILE_URL,
  type IssuerFilter,
  type CertificationRecord,
} from '../../data/certifications';
import {
  Award,
  ExternalLink,
  Filter,
  Search,
  ShieldCheck,
  X,
  FileText,
  Sparkles,
  Eye,
  Cloud,
  CheckCircle2,
} from 'lucide-react';
import { WorldDestinationStage3D } from '../3d/WorldDestinationStage3D';

const PAGE_SIZE = 12;

const ISSUER_STYLES: Record<string, { border: string; badge: string; accent: string }> = {
  Google: { border: 'border-emerald-500/35', badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40', accent: '#10b981' },
  Coursera: { border: 'border-cyan-500/35', badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40', accent: '#06b6d4' },
  Forage: { border: 'border-amber-500/35', badge: 'bg-amber-500/15 text-amber-300 border-amber-500/40', accent: '#f59e0b' },
  Anthropic: { border: 'border-orange-500/35', badge: 'bg-orange-500/15 text-orange-300 border-orange-500/40', accent: '#fb923c' },
  Oracle: { border: 'border-red-500/35', badge: 'bg-red-500/15 text-red-300 border-red-500/40', accent: '#f87171' },
  IBM: { border: 'border-blue-500/35', badge: 'bg-blue-500/15 text-blue-300 border-blue-500/40', accent: '#60a5fa' },
  Cisco: { border: 'border-sky-500/35', badge: 'bg-sky-500/15 text-sky-300 border-sky-500/40', accent: '#38bdf8' },
  LinkedIn: { border: 'border-indigo-500/35', badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40', accent: '#818cf8' },
  OneRoadmap: { border: 'border-lime-500/35', badge: 'bg-lime-500/15 text-lime-300 border-lime-500/40', accent: '#76ff03' },
};

export function CertificationsView() {
  const [activeIssuer, setActiveIssuer] = useState<IssuerFilter>('ALL CREDENTIALS');
  const [activeCategory, setActiveCategory] = useState<string>('All Credentials');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'name' | 'issuer' | 'category'>('name');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [selectedCert, setSelectedCert] = useState<CertificationRecord | null>(null);
  const [showPdfPreview, setShowPdfPreview] = useState<boolean>(false);

  const issuerCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    ISSUER_FILTERS.forEach((filter) => {
      counts[filter] = certificationsDataList.filter((c) => c.issuerFilters.includes(filter)).length;
    });
    return counts;
  }, []);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matches = certificationsDataList.filter((cert) => {
      const matchesIssuer =
        activeIssuer === 'ALL CREDENTIALS' || cert.issuerFilters.includes(activeIssuer);
      if (!matchesIssuer) return false;
      const matchesCategory =
        activeCategory === 'All Credentials' || cert.categories.includes(activeCategory);
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        cert.title.toLowerCase().includes(query) ||
        cert.issuer.toLowerCase().includes(query) ||
        (cert.organization || '').toLowerCase().includes(query) ||
        (cert.platform || '').toLowerCase().includes(query) ||
        cert.credentialType.toLowerCase().includes(query) ||
        (cert.credentialId ? cert.credentialId.toLowerCase().includes(query) : false)
      );
    });
    return [...matches].sort((a, b) => {
      if (sortBy === 'issuer') {
        return (a.organization || a.issuer).localeCompare(b.organization || b.issuer) ||
          a.title.localeCompare(b.title);
      }
      if (sortBy === 'category') {
        return (a.categories[0] || '').localeCompare(b.categories[0] || '') ||
          a.title.localeCompare(b.title);
      }
      return a.title.localeCompare(b.title);
    });
  }, [activeCategory, activeIssuer, searchQuery, sortBy]);

  const handleIssuerChange = (issuerFilter: IssuerFilter) => {
    setActiveIssuer(issuerFilter);
    setVisibleCount(PAGE_SIZE);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setVisibleCount(PAGE_SIZE);
  };

  const handleCategoryChange = (category: string) => {
    setActiveCategory(category);
    setVisibleCount(PAGE_SIZE);
  };

  // Escape closes certificate detail modal
  useEffect(() => {
    if (!selectedCert) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setSelectedCert(null);
        setShowPdfPreview(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [selectedCert]);

  const displayed = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  return (
    <div className="relative min-h-screen pt-24 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto z-10 text-slate-100">
      {/* Header HUD */}
      <div className="mb-6 pb-6 border-b border-white/[0.08]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-emerald-400 font-mono text-xs tracking-widest uppercase mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              06 // CREDENTIAL EXHIBITION &bull; PUBLIC RECORDS
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold text-white tracking-tight">
              CERTIFICATION{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-lime-400 to-amber-300">
                GALLERY
              </span>
            </h1>
            <p className="mt-2 font-sans text-sm sm:text-base text-slate-300 max-w-2xl">
              Browse {certificationsDataList.length} credentials, specializations, skill badges, hackathon records, and job simulations. Each entry links to its supplied credential page.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="https://www.credly.com/users/badal-kumar-sahu/badges/credly"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-orange-400/50 bg-orange-500/15 hover:bg-orange-500/25 text-orange-200 font-mono text-xs font-bold tracking-wider uppercase transition-all shadow-[0_0_20px_rgba(249,115,22,0.16)]"
            >
              <img
                src="https://cdn.credly.com/assets/structure/logo-78b59f8114817c758ca965ed8f1a58a76a39b6fd70d031f771a9bbc581fcde65.svg"
                alt="Credly"
                className="h-4 w-auto max-w-16 object-contain"
                loading="lazy"
                onError={(event) => { event.currentTarget.hidden = true; }}
              />
              <span>VIEW MY CREDLY BADGES</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <a
              href={GOOGLE_CLOUD_PUBLIC_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-400/50 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 font-mono text-xs font-bold tracking-wider uppercase transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)]"
            >
              <Cloud className="w-4 h-4 text-emerald-400" />
              <span>VIEW MY GOOGLE CLOUD SKILLS</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={() => {
                setActiveIssuer('ALL CREDENTIALS');
                setActiveCategory('All Credentials');
                setSearchQuery('');
                setVisibleCount(certificationsDataList.length);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-amber-400/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-200 font-mono text-xs font-bold tracking-wider uppercase transition-all cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>VIEW ALL CREDENTIALS ({certificationsDataList.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3D Credential Exhibition Header */}
      <WorldDestinationStage3D
        kind="certifications"
        title={`${certificationsDataList.length} CREDENTIALS & SKILL BADGES`}
        subtitle="Filter by issuing organization, search by credential ID, inspect PDF completion certificates, or verify directly on Google Skills, Coursera, Credly, Oracle, and Forage."
      />

      {/* Search + Telemetry Counter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by certificate name, issuer, type, or credential ID..."
            className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-white/10 bg-[#080d16]/90 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 transition-all font-mono"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => handleSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 rounded-md transition-colors"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/10 bg-[#080d16]/90 font-mono text-xs text-slate-300 shrink-0">
          <span>SORT:</span>
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as typeof sortBy)}
            aria-label="Sort credentials"
            className="max-w-40 bg-transparent text-slate-100 focus:outline-none"
          >
            <option value="name" className="bg-[#080d16]">Name</option>
            <option value="issuer" className="bg-[#080d16]">Organization</option>
            <option value="category" className="bg-[#080d16]">Category</option>
          </select>
        </label>

        <div className="px-4 py-2.5 rounded-xl border border-white/10 bg-[#080d16]/90 flex items-center gap-2.5 font-mono text-xs shrink-0">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="text-slate-400">SHOWING:</span>
          <span className="text-emerald-300 font-bold">{displayed.length}</span>
          <span className="text-slate-500">/ {filtered.length} MATCHED ({certificationsDataList.length} TOTAL)</span>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-xs text-slate-400 mr-1 select-none">
          <Filter className="w-3.5 h-3.5 text-amber-400" />
          CATEGORY:
        </span>
        {CERTIFICATION_CATEGORIES.map((category) => {
          const count = category === 'All Credentials'
            ? certificationsDataList.length
            : certificationsDataList.filter((cert) => cert.categories.includes(category)).length;
          const isActive = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => handleCategoryChange(category)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all duration-200 border flex items-center gap-1.5 cursor-pointer ${
                isActive
                  ? 'border-amber-400 bg-amber-500/15 text-amber-200 font-bold'
                  : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-200 hover:border-white/20 hover:bg-white/[0.06]'
              }`}
            >
              <span>{category}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/10">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Issuer Filter Tabs */}
      <div className="mb-8 flex flex-wrap items-center gap-2">
        <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-xs text-slate-400 mr-1 select-none">
          <Filter className="w-3.5 h-3.5 text-emerald-400" />
          ISSUER:
        </span>

        {ISSUER_FILTERS.map((issuerFilter) => {
          const count = issuerCounts[issuerFilter] ?? 0;
          const isActive = activeIssuer === issuerFilter;

          return (
            <button
              key={issuerFilter}
              type="button"
              onClick={() => handleIssuerChange(issuerFilter)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono tracking-wider transition-all duration-200 border flex items-center gap-1.5 cursor-pointer ${
                isActive
                  ? 'border-emerald-400 bg-emerald-500/15 text-emerald-300 font-bold shadow-[0_0_14px_rgba(16,185,129,0.25)]'
                  : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-200 hover:border-white/20 hover:bg-white/[0.06]'
              }`}
            >
              <span>{issuerFilter}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isActive ? 'bg-emerald-400/20 text-emerald-200 font-bold' : 'bg-white/10 text-slate-400'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Empty Fallback */}
      {filtered.length === 0 && (
        <div className="p-12 text-center rounded-2xl border border-white/10 bg-[#080d16]/80 backdrop-blur-md my-8">
          <ShieldCheck className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-display font-bold text-white mb-1">No Matching Credentials Found</h3>
          <p className="text-sm text-slate-400 font-sans max-w-md mx-auto mb-4">
            No credential matches &quot;{searchQuery}&quot; under &quot;{activeIssuer}&quot; and &quot;{activeCategory}&quot;.
          </p>
          <button
            type="button"
            onClick={() => {
              handleIssuerChange('ALL CREDENTIALS');
              handleCategoryChange('All Credentials');
              handleSearchChange('');
            }}
            className="px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono text-xs hover:bg-emerald-500/30 transition-colors cursor-pointer"
          >
            Show All {certificationsDataList.length} Credentials
          </button>
        </div>
      )}

      {/* Credential Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayed.map((cert) => {
          const style = ISSUER_STYLES[cert.issuer] || {
            border: 'border-white/15',
            badge: 'bg-white/[0.06] text-slate-200 border-white/15',
            accent: '#cbd5e1',
          };

          return (
            <div
              key={cert.id}
              className={`p-6 rounded-2xl border ${style.border} bg-[#080c14]/92 backdrop-blur-md hover:border-emerald-400/60 hover:bg-[#0b111d] transition-all duration-300 flex flex-col justify-between group shadow-xl relative overflow-hidden`}
            >
              {/* Top Rotating/Metallic Accent Bar */}
              <div
                className="absolute top-0 left-0 right-0 h-0.5 opacity-70"
                style={{ backgroundColor: style.accent }}
              />

              <div>
                {/* Issuer + Credential Type */}
                <div className="flex items-start justify-between gap-2 mb-4">
                  <div className="min-w-0 flex-1">
                    <div
                      aria-label={`Issuing organization: ${cert.organization || cert.issuer}`}
                      className={`max-w-full inline-flex flex-col px-2.5 py-1 rounded-md border ${style.badge}`}
                    >
                      <span className="font-mono text-xs font-bold leading-tight truncate">
                        {(cert.organization || cert.issuer).toUpperCase()}
                      </span>
                      {cert.platform && (
                        <span className="mt-0.5 text-[9px] font-mono opacity-80 leading-tight">
                          PLATFORM: {cert.platform.toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="shrink-0 px-2 py-0.5 rounded text-[10px] font-mono tracking-wider border border-white/10 bg-white/[0.04] text-slate-300 flex items-center gap-1">
                    {cert.isPdf ? (
                      <FileText className="w-3 h-3 text-amber-400" />
                    ) : (
                      <Sparkles className="w-3 h-3 text-emerald-400" />
                    )}
                    {cert.credentialType}
                  </span>
                </div>

                {/* Official image if available (never fabricated) */}
                {cert.certificateImage && (
                  <div className="mb-3 rounded-xl overflow-hidden border border-white/10 h-32 bg-black/40">
                    <img
                      src={cert.certificateImage}
                      alt={cert.title}
                      className="w-full h-full object-contain"
                      loading="lazy"
                      onError={(event) => { event.currentTarget.parentElement?.remove(); }}
                    />
                  </div>
                )}

                {/* Title */}
                <h3
                  onClick={() => {
                    setSelectedCert(cert);
                    setShowPdfPreview(false);
                  }}
                  className="text-base sm:text-lg font-display font-bold text-white group-hover:text-emerald-300 transition-colors leading-snug mb-2 cursor-pointer"
                >
                  {cert.title}
                </h3>

                {/* Status & Category */}
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-400 mb-3">
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    <CheckCircle2 className="w-3 h-3" />
                    Completed
                  </span>
                  <span className="text-slate-600">&bull;</span>
                  <span className="truncate">{cert.categories.join(' · ')}</span>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-white/[0.08] mt-3 flex flex-col gap-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400 text-[11px]">CREDENTIAL ID:</span>
                  {cert.credentialId ? (
                    <span className="text-emerald-300 font-bold text-[11px] select-all bg-white/[0.04] px-1.5 py-0.5 rounded border border-white/10 truncate max-w-[165px]">
                      {cert.credentialId}
                    </span>
                  ) : (
                    <span className="text-slate-500 text-[11px] italic">Not supplied</span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCert(cert);
                      setShowPdfPreview(false);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-white/15 bg-white/[0.03] hover:border-emerald-400/50 text-slate-200 hover:text-white font-mono text-[11px] font-semibold tracking-wider uppercase transition-all cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-emerald-400" />
                    <span>DETAILS</span>
                  </button>

                  <a
                    href={cert.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 hover:text-emerald-200 font-mono text-[11px] font-bold tracking-wider uppercase transition-all"
                  >
                    <span>{cert.isPdf ? 'OPEN PDF' : 'VIEW CERTIFICATE'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination / Load More Controls */}
      {filtered.length > PAGE_SIZE && (
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          {hasMore && (
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => Math.min(filtered.length, prev + PAGE_SIZE))}
              className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-black tracking-widest uppercase transition-all cursor-pointer"
            >
              LOAD MORE ({filtered.length - visibleCount} REMAINING)
            </button>
          )}
          {hasMore && (
            <button
              type="button"
              onClick={() => setVisibleCount(filtered.length)}
              className="px-5 py-3 rounded-xl border border-white/20 bg-white/[0.04] hover:border-emerald-400/50 text-slate-200 font-mono text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer"
            >
              SHOW ALL {filtered.length}
            </button>
          )}
        </div>
      )}

      {/* Certificate Detail Modal (with PDF preview + external verification link) */}
      {selectedCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl overflow-y-auto"
          onClick={() => {
            setSelectedCert(null);
            setShowPdfPreview(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-label={selectedCert.title}
        >
          <div
            className="relative w-full max-w-2xl rounded-3xl border border-emerald-500/35 bg-[#070b12] p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                setSelectedCert(null);
                setShowPdfPreview(false);
              }}
              className="absolute top-5 right-5 p-2 rounded-xl border border-white/15 bg-white/[0.04] text-slate-400 hover:text-white cursor-pointer"
              aria-label="Close credential details"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-wrap items-center gap-2 font-mono text-xs mb-3">
              <span className="px-2.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-bold">
                {(selectedCert.organization || selectedCert.issuer).toUpperCase()}
              </span>
              <span className="px-2.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
                {selectedCert.credentialType}
              </span>
              <span className="text-slate-400">#{String(selectedCert.itemNumber).padStart(2, '0')}</span>
            </div>

            <h3 className="text-2xl font-display font-extrabold text-white mb-4 pr-8">
              {selectedCert.title}
            </h3>

            <div className="space-y-3 p-4 rounded-2xl border border-white/10 bg-white/[0.02] font-mono text-xs mb-6">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">ISSUING ORGANIZATION</span>
                <span className="text-white font-semibold">{selectedCert.organization || selectedCert.issuer}</span>
              </div>
              {selectedCert.platform && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">DELIVERY PLATFORM</span>
                  <span className="text-slate-200">{selectedCert.platform}</span>
                </div>
              )}
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">COMPLETION STATUS</span>
                <span className="text-emerald-400 font-bold">Completed</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">CREDENTIAL TYPE</span>
                <span className="text-slate-200">{selectedCert.credentialType}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">CREDENTIAL ID</span>
                <span className="text-emerald-300 font-bold select-all">
                  {selectedCert.credentialId || 'Not supplied'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">CATEGORIES</span>
                <span className="text-slate-200 text-right">{selectedCert.categories.join(' · ')}</span>
              </div>
            </div>

            {selectedCert.certificateImage && (
              <div className="mb-6 rounded-2xl overflow-hidden border border-white/15 bg-black/40 h-64 flex items-center justify-center">
                <img
                  src={selectedCert.certificateImage}
                  alt={`${selectedCert.issuer} badge artwork for ${selectedCert.title}`}
                  className="max-h-full max-w-full object-contain"
                  onError={(event) => { event.currentTarget.parentElement?.remove(); }}
                />
              </div>
            )}

            {selectedCert.isPdf && showPdfPreview && (
              <div className="mb-6 rounded-2xl overflow-hidden border border-white/15 bg-black h-72 sm:h-80">
                <iframe
                  src={selectedCert.url}
                  title={`${selectedCert.title} PDF Preview`}
                  className="w-full h-full"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {selectedCert.isPdf && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowPdfPreview((p) => !p)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-amber-400/50 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 font-mono text-xs font-bold tracking-wider uppercase cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                    <span>{showPdfPreview ? 'HIDE PDF PREVIEW' : 'PREVIEW CERTIFICATE PDF'}</span>
                  </button>
                  <a
                    href={selectedCert.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/20 bg-white/[0.04] hover:border-white/40 text-white font-mono text-xs font-bold tracking-wider uppercase"
                  >
                    <span>OPEN ORIGINAL PDF</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </>
              )}

              <a
                href={selectedCert.verificationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-black tracking-wider uppercase transition-all"
              >
                <Award className="w-4 h-4" />
                <span>VERIFY CREDENTIAL</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default CertificationsView;
