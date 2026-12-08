import { useState, useEffect, useCallback } from 'react';
import { ChevronRight, ArrowUpRight, Compass, ShieldCheck, Radio, CheckCircle2 } from 'lucide-react';
import { PORTFOLIO_DESTINATIONS } from '../data/navigationDestinations';
import { soundEngine } from '../utils/soundEngine';

interface WorldNavigationHubProps {
  onSelectSection: (sectionId: string) => void;
  onResumeClick: () => void;
  visitorName?: string;
  completedMissions?: string[];
}

export function WorldNavigationHub({
  onSelectSection,
  onResumeClick,
  visitorName = 'SPACE EXPLORER',
  completedMissions = [],
}: WorldNavigationHubProps) {
  const [hoveredId, setHoveredId] = useState<string>('profile');

  const openDestination = useCallback((id: string) => {
    soundEngine.playClick();
    onSelectSection(id);
  }, [onSelectSection]);

  // Keyboard number keys 1-9 to open any destination directly
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '9') {
        const idx = parseInt(e.key, 10) - 1;
        const target = PORTFOLIO_DESTINATIONS[idx];
        if (target) {
          e.preventDefault();
          openDestination(target.id);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openDestination]);

  const activeConfig =
    PORTFOLIO_DESTINATIONS.find((d) => d.id === hoveredId) || PORTFOLIO_DESTINATIONS[0];
  const exploredCount = completedMissions.length;
  const missionPct = Math.round((exploredCount / PORTFOLIO_DESTINATIONS.length) * 100);

  return (
    <div className="relative min-h-screen flex flex-col justify-between pt-20 pb-20 px-4 sm:px-6 lg:px-8 z-20 pointer-events-none select-none gap-4">
      {/* 1. TOP HOLOGRAPHIC HEADER */}
      <div className="max-w-7xl w-full mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-4 pointer-events-auto mt-1">
        <div>
          <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 backdrop-blur-md text-emerald-400 font-mono text-xs font-bold tracking-wider shadow-[0_0_15px_rgba(16,185,129,0.3)] mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            BADAL&apos;S WORLD 2.0 &bull; DIRECT NAVIGATION HUB
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl xl:text-6xl font-display font-black uppercase tracking-tight text-white drop-shadow-[0_0_35px_rgba(0,0,0,0.9)]">
            THE INTERACTIVE{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-lime-400 to-amber-300">
              PROFESSIONAL UNIVERSE
            </span>
          </h1>

          <div className="inline-flex flex-wrap items-center gap-2.5 font-mono text-xs text-slate-200 mt-2 px-3 py-1.5 rounded-lg bg-[#05070a]/75 border border-white/10 backdrop-blur-md">
            <span className="text-emerald-300 font-semibold">WELCOME ABOARD, {(visitorName || 'SPACE EXPLORER').toUpperCase()}</span>
            <span className="text-slate-600">|</span>
            <span className="text-amber-300 font-semibold">
              SECTIONS EXPLORED: {exploredCount} / {PORTFOLIO_DESTINATIONS.length} ({missionPct}%)
            </span>
          </div>
        </div>

        {/* Action button: Digital Resume */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onResumeClick}
            className="px-4 py-2.5 rounded-xl border border-white/20 hover:border-emerald-400/80 bg-[#070b14]/85 hover:bg-emerald-500/10 text-slate-200 hover:text-emerald-300 font-mono text-xs tracking-wider transition-all duration-300 flex items-center gap-2 cursor-pointer shadow-lg backdrop-blur-md"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>DOWNLOAD RESUME</span>
          </button>
        </div>
      </div>

      {/* 2. CENTER ACTIVE DESTINATION PREVIEW HUD */}
      <div className="max-w-7xl w-full mx-auto my-auto py-4 pointer-events-auto">
        <div className="max-w-2xl p-4 sm:p-5 rounded-2xl border border-white/10 bg-[#070b14]/82 backdrop-blur-md shadow-[0_15px_50px_rgba(0,0,0,0.85)] relative overflow-hidden transition-all duration-300">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <div className="font-mono text-xs text-emerald-400 font-bold uppercase tracking-wider flex flex-wrap items-center gap-2">
              <span>[ {activeConfig.tab} ]</span>
              <span className="text-slate-500">&bull;</span>
              <span className="text-amber-300">{activeConfig.shortTag}</span>
            </div>
            <div className="font-mono text-[10px] text-emerald-400/90 flex items-center gap-1.5 shrink-0">
              <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
              <span>{completedMissions.includes(activeConfig.id) ? 'SECTION EXPLORED' : 'DIRECT ACCESS READY'}</span>
            </div>
          </div>

          <h2 className="text-xl sm:text-2xl font-display font-extrabold text-white tracking-tight mb-1">
            {activeConfig.label}
          </h2>

          <p className="text-xs sm:text-sm text-slate-300 font-mono leading-relaxed mb-3">
            {activeConfig.tagline}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-white/[0.08] font-mono text-xs">
            <span className="text-slate-400">DIRECT PORTFOLIO MODULE</span>
            <button
              type="button"
              onClick={() => openDestination(activeConfig.id)}
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold tracking-wider uppercase transition-all shadow-[0_0_15px_rgba(16,185,129,0.4)] flex items-center gap-1.5 cursor-pointer"
            >
              <span>OPEN {activeConfig.label}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 3. NINE DIRECT PORTFOLIO DESTINATIONS GRID */}
      <div className="max-w-7xl w-full mx-auto pointer-events-auto">
        <div className="flex items-center justify-between mb-2 font-mono text-xs text-slate-200 px-3 py-1.5 rounded-lg bg-[#05070a]/75 border border-white/10 backdrop-blur-md">
          <span className="flex items-center gap-2">
            <Compass className="w-3.5 h-3.5 text-emerald-400" />
            NINE PORTFOLIO DESTINATIONS &bull; DIRECT ACCESS [1 - 9]
          </span>
          <span className="text-[10px] text-slate-300 hidden sm:inline">
            EXPLORED: {exploredCount}/9 &bull; PRESS 1-9 OR CLICK ANY MODULE
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-9 gap-2">
          {PORTFOLIO_DESTINATIONS.map((dest) => {
            const isHovered = hoveredId === dest.id;
            const isExplored = completedMissions.includes(dest.id);

            return (
              <button
                key={dest.id}
                type="button"
                onClick={() => openDestination(dest.id)}
                onMouseEnter={() => {
                  setHoveredId(dest.id);
                  soundEngine.playHover();
                }}
                onFocus={() => setHoveredId(dest.id)}
                className={`relative p-2.5 sm:p-3 rounded-xl border text-left transition-all duration-200 backdrop-blur-md cursor-pointer flex flex-col justify-between min-h-[96px] sm:min-h-[112px] outline-none group ${
                  isHovered
                    ? 'border-emerald-400 bg-emerald-500/20 text-white shadow-[0_0_25px_rgba(16,185,129,0.3)] -translate-y-1'
                    : isExplored
                    ? 'border-emerald-500/35 bg-[#071412]/85 text-slate-200 hover:border-emerald-400/70'
                    : 'border-white/10 bg-[#070b14]/85 text-slate-300 hover:border-white/25 hover:bg-white/[0.06]'
                }`}
              >
                <div className="flex items-center justify-between w-full font-mono text-[10px]">
                  <span className={`font-bold ${isHovered ? 'text-emerald-400' : 'text-slate-400'}`}>
                    {dest.tab}
                  </span>
                  {isExplored ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <ArrowUpRight
                      className={`w-3 h-3 transition-transform ${
                        isHovered ? 'text-emerald-300 translate-x-0.5 -translate-y-0.5' : 'text-slate-500'
                      }`}
                    />
                  )}
                </div>

                <div className="my-1">
                  <div
                    className={`font-display text-xs font-black tracking-wide leading-tight ${
                      isHovered ? 'text-white' : 'text-slate-200'
                    }`}
                  >
                    {dest.label}
                  </div>
                  <div className="font-mono text-[9px] text-slate-400 uppercase tracking-wider truncate mt-0.5">
                    {dest.shortTag}
                  </div>
                </div>

                <div className="flex items-center gap-1 font-mono text-[9px]">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isExplored ? 'bg-emerald-400' : isHovered ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'
                    }`}
                  />
                  <span className={isExplored ? 'text-emerald-300 font-semibold' : isHovered ? 'text-emerald-300 font-semibold' : 'text-slate-400'}>
                    {isExplored ? 'EXPLORED' : 'OPEN'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default WorldNavigationHub;
