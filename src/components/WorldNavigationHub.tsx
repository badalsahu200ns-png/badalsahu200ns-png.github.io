import { useState, useEffect } from 'react';
import { TRANSPORTATION_DESTINATIONS, TRANSPORTATION_MODE_LIST } from './transportation/TransportationConfig';
import { ChevronRight, ArrowUpRight, Compass, ShieldCheck, Radio } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface WorldNavigationHubProps {
  onSelectSection: (sectionId: string) => void;
  onResumeClick: () => void;
  visitorName?: string;
}

export function WorldNavigationHub({
  onSelectSection,
  onResumeClick,
  visitorName = 'PILOT',
}: WorldNavigationHubProps) {
  const [hoveredId, setHoveredId] = useState<string>('profile');

  // Keyboard number keys 1-9 to select gateway directly
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '9') {
        const idx = parseInt(e.key, 10) - 1;
        const target = TRANSPORTATION_MODE_LIST[idx];
        if (target) {
          e.preventDefault();
          soundEngine.playClick();
          onSelectSection(target.id);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSelectSection]);

  const activeConfig = TRANSPORTATION_DESTINATIONS[hoveredId] || TRANSPORTATION_DESTINATIONS['profile'];

  return (
    <div className="relative min-h-screen flex flex-col justify-between pt-20 pb-16 px-4 sm:px-6 lg:px-8 z-20 pointer-events-none select-none">
      
      {/* 1. TOP HOLOGRAPHIC HEADER */}
      <div className="max-w-7xl w-full mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4 pointer-events-auto mt-2">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 text-emerald-400 font-mono text-xs font-bold tracking-wider shadow-[0_0_15px_rgba(16,185,129,0.3)] mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            BADAL // 001 &bull; GLOBAL COMMAND ACTIVE
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-display font-black uppercase tracking-tight text-white drop-shadow-[0_0_35px_rgba(255,255,255,0.25)]">
            THE PROFESSIONAL <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-cyan-400 to-emerald-300">OPERATING SYSTEM</span>
          </h1>

          <div className="flex items-center gap-3 font-mono text-xs text-slate-300 mt-1">
            <span className="text-cyan-400 font-semibold">NAVIGATION PROTOCOL // ACTIVE</span>
            <span className="text-slate-600">|</span>
            <span>PILOT: {visitorName.toUpperCase()}</span>
            <span className="text-slate-600">|</span>
            <span className="text-emerald-400">TOUCHDOWN CONFIRMED AT BADAL TOWER</span>
          </div>
        </div>

        {/* Action button: Digital Resume */}
        <div className="flex items-center gap-3">
          <button
            onClick={onResumeClick}
            className="px-4 py-2.5 rounded-xl border border-white/20 hover:border-cyan-400/80 bg-[#070b14]/80 hover:bg-cyan-500/10 text-slate-200 hover:text-cyan-300 font-mono text-xs tracking-wider transition-all duration-300 flex items-center gap-2 cursor-pointer shadow-lg backdrop-blur-md"
          >
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span>DOWNLOAD RESUME</span>
          </button>
        </div>
      </div>

      {/* 2. CENTER ACTIVE TELEMETRY HUD PROJECTION */}
      <div className="max-w-7xl w-full mx-auto my-auto py-4 pointer-events-auto">
        <div className="max-w-2xl p-4 sm:p-5 rounded-2xl border border-white/10 bg-[#070b14]/75 backdrop-blur-md shadow-[0_15px_50px_rgba(0,0,0,0.85)] relative overflow-hidden transition-all duration-300">
          <div className="absolute top-2 right-3 font-mono text-[10px] text-cyan-400/70 flex items-center gap-1.5">
            <Radio className="w-3 h-3 text-cyan-400 animate-pulse" />
            <span>TRANSMISSION ACTIVE</span>
          </div>

          <div className="font-mono text-xs text-emerald-400 font-bold uppercase tracking-wider mb-1 flex items-center gap-2">
            <span>[ GATEWAY {activeConfig.tabNumber} ]</span>
            <span>{activeConfig.vehicleName}</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-display font-extrabold text-white tracking-tight mb-1">
            {activeConfig.destinationNode}
          </h2>

          <p className="text-xs sm:text-sm text-slate-300 font-mono leading-relaxed mb-3">
            {activeConfig.story}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.08] font-mono text-xs">
            <span className="text-cyan-300 font-semibold">{activeConfig.speedLabel}</span>
            <button
              onClick={() => {
                soundEngine.playClick();
                onSelectSection(activeConfig.id);
              }}
              className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold tracking-wider uppercase transition-all shadow-[0_0_15px_rgba(16,185,129,0.4)] flex items-center gap-1.5 cursor-pointer"
            >
              <span>BOARD {activeConfig.vehicleName}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 3. NINE TRANSPORTATION GATEWAYS GRID */}
      <div className="max-w-7xl w-full mx-auto pointer-events-auto">
        <div className="flex items-center justify-between mb-2 font-mono text-xs text-slate-400">
          <span className="flex items-center gap-2">
            <Compass className="w-3.5 h-3.5 text-emerald-400" />
            SELECT TRANSPORTATION GATEWAY [1 - 9]
          </span>
          <span className="text-[10px] text-slate-500 hidden sm:inline">
            PRESS 1-9 OR CLICK TO LAUNCH VEHICLE EXPEDITION
          </span>
        </div>

        {/* 9 Gateways Strip */}
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2">
          {TRANSPORTATION_MODE_LIST.map((mode) => {
            const isHovered = hoveredId === mode.id;

            return (
              <button
                key={mode.id}
                onClick={() => {
                  soundEngine.playClick();
                  onSelectSection(mode.id);
                }}
                onMouseEnter={() => {
                  setHoveredId(mode.id);
                  soundEngine.playHover();
                }}
                className={`relative p-2.5 sm:p-3 rounded-xl border text-left transition-all duration-200 backdrop-blur-md cursor-pointer flex flex-col justify-between min-h-[90px] sm:min-h-[105px] outline-none group ${
                  isHovered
                    ? 'border-emerald-400 bg-emerald-500/20 text-white shadow-[0_0_25px_rgba(16,185,129,0.3)] -translate-y-1'
                    : 'border-white/10 bg-[#070b14]/85 text-slate-300 hover:border-white/25 hover:bg-white/[0.06]'
                }`}
              >
                {/* Gateway Tab Number & Enter Glyph */}
                <div className="flex items-center justify-between w-full font-mono text-[10px]">
                  <span className={`font-bold ${isHovered ? 'text-emerald-400' : 'text-slate-400'}`}>
                    {mode.tab}
                  </span>
                  <ArrowUpRight className={`w-3 h-3 transition-transform ${isHovered ? 'text-emerald-300 translate-x-0.5 -translate-y-0.5' : 'text-slate-500'}`} />
                </div>

                {/* Gateway Vehicle & Chapter Name */}
                <div className="my-1">
                  <div className={`font-display text-xs sm:text-sm font-black tracking-wide leading-tight ${isHovered ? 'text-white' : 'text-slate-200'}`}>
                    {mode.label}
                  </div>
                  <div className="font-mono text-[9px] text-slate-400 uppercase tracking-wider truncate mt-0.5">
                    {mode.id.replace('-', ' ')}
                  </div>
                </div>

                {/* Status Indicator */}
                <div className="flex items-center gap-1 font-mono text-[9px]">
                  <span className={`w-1.5 h-1.5 rounded-full ${isHovered ? 'bg-emerald-400 animate-ping' : 'bg-cyan-400'}`} />
                  <span className={isHovered ? 'text-emerald-300 font-semibold' : 'text-slate-500'}>
                    READY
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
