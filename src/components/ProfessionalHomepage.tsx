import { useState } from 'react';
import { ArrowDown, ArrowUpRight, BriefcaseBusiness, FileText, MapPin, Sparkles, UserRound } from 'lucide-react';
import { profileData } from '../data/portfolioData';

const sections = [
  { id: 'profile', label: 'PROFILE' },
  { id: 'internships', label: 'CURRENT INTERNSHIPS' },
  { id: 'experience', label: 'PROFESSIONAL EXPERIENCE' },
  { id: 'projects', label: 'FEATURED PROJECTS' },
  { id: 'education', label: 'EDUCATION' },
  { id: 'certifications', label: 'CERTIFICATIONS' },
  { id: 'core-skills', label: 'CORE SKILLS' },
  { id: 'technical-skills', label: 'TECHNICAL SKILLS' },
  { id: 'contact', label: 'CONTACT & COLLABORATION' },
];

interface ProfessionalHomepageProps {
  visitorName: string;
  onSaveVisitorName: (name: string) => void;
  onResumeClick: () => void;
  onNavigate: (sectionId: string) => void;
}

export function ProfessionalHomepage({ visitorName, onSaveVisitorName, onResumeClick, onNavigate }: ProfessionalHomepageProps) {
  const [videoError, setVideoError] = useState(false);
  const [nameEditorOpen, setNameEditorOpen] = useState(false);
  const [nameDraft, setNameDraft] = useState(visitorName);
  const capabilities = profileData.headline.split('·').map((item) => item.trim()).filter(Boolean);

  return (
    <>
      <header className="portfolio-topbar sticky top-0 z-50 border-b border-white/[0.08] bg-[#050914]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-10">
          <a href="#top" className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300" aria-label="BADAL'S WORLD home">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10 text-xs font-bold text-cyan-200">BK</span>
            <span className="hidden sm:block text-sm font-semibold tracking-wide text-white">BADAL&apos;S WORLD <span className="text-slate-500">2.0</span></span>
          </a>
          <div className="relative flex min-w-0 items-center gap-2 sm:gap-3">
            {visitorName && <span className="hidden max-w-36 truncate text-xs text-slate-400 md:block">WELCOME, {visitorName.toUpperCase()}</span>}
            <button type="button" aria-label={visitorName ? 'Edit visitor name' : 'Add visitor name'} aria-expanded={nameEditorOpen} aria-controls="visitor-name-form" onClick={() => setNameEditorOpen((open) => !open)} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-2 text-[10px] font-medium text-slate-300 transition hover:border-cyan-200/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300 sm:px-3 sm:text-xs">
              <UserRound className="h-3.5 w-3.5" /> <span className="hidden sm:inline">{visitorName ? 'EDIT NAME' : 'ADD YOUR NAME'}</span>
            </button>
            <button onClick={onResumeClick} className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-cyan-300/30 bg-cyan-300/10 px-3 py-2 text-xs font-semibold text-cyan-100 transition hover:border-cyan-200/60 hover:bg-cyan-300/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300">
              <FileText className="h-4 w-4" /> VIEW RESUME
            </button>
            {nameEditorOpen && <form id="visitor-name-form" onSubmit={(event) => { event.preventDefault(); onSaveVisitorName(nameDraft); setNameEditorOpen(false); }} className="absolute right-0 top-full z-50 mt-3 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-white/15 bg-[#09111f] p-4 shadow-2xl">
              <label htmlFor="visitor-name" className="mb-2 block text-xs font-medium text-slate-200">Personalize your visit</label>
              <div className="flex gap-2">
                <input id="visitor-name" value={nameDraft} onChange={(event) => setNameDraft(event.target.value)} maxLength={40} autoComplete="name" placeholder="Your name (optional)" className="min-w-0 flex-1 rounded-lg border border-white/15 bg-black/25 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-cyan-200/60 focus:outline-none" />
                <button type="submit" className="rounded-lg bg-cyan-300 px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">SAVE</button>
              </div>
            </form>}
          </div>
        </div>
      </header>

      <section id="profile" aria-label="Profile and introduction" className="portfolio-hero scroll-mt-16 relative isolate overflow-hidden border-b border-white/[0.06]">
        <div className="portfolio-grid absolute inset-0 -z-20 opacity-40" />
        <div className="pointer-events-none absolute -left-40 top-10 -z-10 h-96 w-96 rounded-full bg-blue-600/15 blur-[120px]" />
        <div className="pointer-events-none absolute right-0 top-0 -z-10 h-[32rem] w-[32rem] rounded-full bg-cyan-400/10 blur-[140px]" />

        <div className="mx-auto grid min-h-[calc(100svh-64px)] max-w-[1440px] grid-cols-1 items-center gap-6 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1.05fr_0.9fr_0.72fr] lg:gap-8 lg:px-10 lg:py-12">
          <div className="order-1 flex flex-col items-start text-left">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/[0.07] px-3 py-1.5 text-[11px] font-medium tracking-wide text-emerald-100">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(110,231,183,.8)]" />
              BUSINESS · DATA · AI · SOFTWARE
            </div>
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.22em] text-cyan-200/70">PROFESSIONAL PORTFOLIO</p>
            <h1 className="max-w-3xl text-[2.65rem] font-semibold leading-[0.98] tracking-[-0.045em] text-white sm:text-6xl xl:text-7xl">
              BADAL KUMAR <span className="bg-gradient-to-r from-cyan-200 via-blue-300 to-emerald-200 bg-clip-text text-transparent">SAHU</span>
            </h1>
            <p className="mt-4 max-w-2xl text-lg font-medium leading-snug text-slate-100 sm:text-xl">Building at the intersection of Business, Data, AI &amp; Software.</p>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">{profileData.summary}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {capabilities.map((capability) => <span key={capability} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-200">{capability}</span>)}
            </div>
            <div className="mt-7 flex w-full flex-wrap gap-3">
              <button onClick={() => onNavigate('profile-details')} className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 to-blue-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-[0_8px_30px_rgba(34,211,238,.2)] transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
                ENTER CAREER WORLD <ArrowDown className="h-4 w-4" />
              </button>
              <button onClick={() => onNavigate('projects')} className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-white transition hover:border-cyan-200/50 hover:bg-cyan-300/[0.08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300">
                EXPLORE PROJECTS <ArrowUpRight className="h-4 w-4" />
              </button>
              <button onClick={onResumeClick} className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-slate-300 transition hover:border-white/25 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300">VIEW RESUME</button>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-cyan-300" /> {profileData.location}</span>
              <span className="inline-flex items-center gap-1.5"><BriefcaseBusiness className="h-3.5 w-3.5 text-emerald-300" /> {profileData.availability}</span>
            </div>
          </div>

          <div className="order-2 mx-auto w-full max-w-[440px] lg:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.7rem] border border-cyan-200/20 bg-[#0b1424] shadow-[0_25px_100px_rgba(0,0,0,.55)]">
              {!videoError ? (
                <video autoPlay muted loop playsInline preload="metadata" poster={profileData.cinematic.poster} onError={() => setVideoError(true)} aria-label="Badal Kumar Sahu walking portrait" className="absolute inset-0 h-full w-full object-cover object-center saturate-[0.82] contrast-[1.04]">
                  <source src={profileData.cinematic.video} type="video/mp4" />
                </video>
              ) : (
                <img src="/media/profile/badal-portrait.png" alt="Badal Kumar Sahu" className="absolute inset-0 h-full w-full object-cover object-top" onError={(event) => { event.currentTarget.src = '/media/profile/badal.png'; }} />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#030710] via-[#06101a]/15 to-[#07111c]/15" />
              <div className="absolute inset-0 bg-cyan-800/[0.08] mix-blend-color" />
              <div className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] text-cyan-100 backdrop-blur-md">PROFILE / INDIA</div>
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-200"><Sparkles className="h-3.5 w-3.5" /> Professional profile</div>
                <p className="text-xl font-semibold text-white sm:text-2xl">Business insight. Practical technology.</p>
                <p className="mt-2 text-sm text-slate-200/80">Data analytics · Generative AI · Software development</p>
              </div>
            </div>
            <p className="mt-3 text-center text-[11px] tracking-wide text-slate-500">Authentic walking footage · muted and optimized for inline playback</p>
          </div>

          <nav aria-label="Portfolio sections" className="order-3 rounded-2xl border border-white/10 bg-slate-950/65 p-4 shadow-2xl backdrop-blur-xl sm:p-5">
            <div className="mb-3 flex items-end justify-between gap-2 border-b border-white/[0.08] pb-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-200/70">Portfolio</p>
                <h2 className="mt-1 text-base font-semibold text-white">Explore sections</h2>
              </div>
              <span className="text-[10px] text-slate-500">01—09</span>
            </div>
            <ol className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
              {sections.map((section, index) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} onClick={(event) => { event.preventDefault(); onNavigate(section.id); }} className="group flex min-h-10 items-center gap-3 rounded-lg border border-transparent px-2.5 py-2 text-xs text-slate-300 transition hover:border-cyan-200/15 hover:bg-cyan-200/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300">
                    <span className="w-5 shrink-0 font-mono text-[10px] text-cyan-200/55">0{index + 1}</span>
                    <span className="min-w-0 flex-1 leading-snug">{section.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-600 transition group-hover:text-cyan-200" />
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </section>
    </>
  );
}

