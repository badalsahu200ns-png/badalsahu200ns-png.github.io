import { useState, useEffect } from 'react';
import { profileData } from '../data/portfolioData';
import { ArrowLeft, FileText, Activity, Rocket, Volume2, VolumeX } from 'lucide-react';
import { DeploymentStatusBadge } from './common/DeploymentStatusBadge';
import { soundEngine } from '../utils/soundEngine';

interface HudHeaderProps {
  currentSection: string | null;
  visitorName?: string;
  onBackToMenu: () => void;
  onResumeClick: () => void;
  onReplayLaunch?: () => void;
}

export function HudHeader({
  currentSection,
  visitorName,
  onBackToMenu,
  onResumeClick,
  onReplayLaunch,
}: HudHeaderProps) {
  const [timeString, setTimeString] = useState('');
  const [isMuted, setIsMuted] = useState(() => soundEngine.getMuted());

  const displayVisitor = (visitorName && visitorName.trim()) ? visitorName.trim().toUpperCase() : 'SPACE EXPLORER';

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeString(
        now.toLocaleTimeString('en-US', {
          timeZone: 'Asia/Kolkata',
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleSound = () => {
    const next = soundEngine.toggleMute();
    setIsMuted(next);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-[#05070a]/88 backdrop-blur-md border-b border-white/[0.08] px-3 sm:px-6 lg:px-8 py-3 select-none no-print">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Left: Brand Identity or Back Button */}
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          {currentSection ? (
            <button
              type="button"
              onClick={onBackToMenu}
              className="group flex items-center gap-2 px-3 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 font-mono text-xs tracking-wider transition-all duration-200 cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.2)] shrink-0"
              aria-label="Return to BADAL'S WORLD 2.0 Navigation Hub"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
              <span className="font-bold">BACK TO WORLD</span>
              <kbd className="hidden md:inline-block px-1.5 py-0.2 bg-black/50 border border-white/20 rounded text-[10px] text-slate-400">
                ESC
              </kbd>
            </button>
          ) : (
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg border border-emerald-500/45 bg-emerald-500/10 flex items-center justify-center font-mono text-emerald-400 font-bold text-sm tracking-wider shrink-0 shadow-[0_0_12px_rgba(16,185,129,0.2)]">
                B
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-mono text-xs sm:text-sm tracking-[0.18em] font-semibold text-white flex items-center gap-1.5 truncate">
                  BADAL&apos;S WORLD 2.0
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                </span>
                <span className="text-[10px] text-slate-400 font-mono tracking-wider hidden sm:inline truncate">
                  THE INTERACTIVE PROFESSIONAL UNIVERSE
                </span>
              </div>
            </div>
          )}

          {/* Section Breadcrumb if in a section */}
          {currentSection && (
            <div className="hidden sm:flex items-center gap-2 text-xs font-mono truncate">
              <span className="text-slate-600">//</span>
              <span className="text-emerald-400 font-bold tracking-wider uppercase truncate">
                {currentSection.replace(/-/g, ' ')}
              </span>
            </div>
          )}
        </div>

        {/* Center: Live Timezone & Telemetry */}
        <div className="hidden xl:flex items-center gap-4 font-mono text-xs text-slate-400 border border-white/[0.06] bg-black/40 px-3.5 py-1.5 rounded-full">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            <span className="font-bold">ONLINE</span>
          </div>
          <span className="text-slate-600">&bull;</span>
          <span>IST: {timeString || 'UTC+5:30'}</span>
          <span className="text-slate-600">&bull;</span>
          <span className="text-slate-300">{profileData.location}</span>
        </div>

        {/* Right: Actions + Phase 16 Visitor HUD Pill */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden md:block">
            <DeploymentStatusBadge align="right" />
          </div>

          <button
            type="button"
            onClick={handleToggleSound}
            className={`p-2 rounded-lg border font-mono text-xs transition-all cursor-pointer ${
              !isMuted
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-white/15 bg-white/[0.03] text-slate-400 hover:text-white'
            }`}
            title={isMuted ? 'Unmute audio' : 'Mute audio'}
            aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          {onReplayLaunch && (
            <button
              type="button"
              onClick={onReplayLaunch}
              className="group hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-amber-500/35 bg-amber-500/[0.08] hover:bg-amber-500/20 text-amber-300 font-mono text-xs tracking-wider transition-all duration-200 cursor-pointer"
              title="Replay Space Journey"
            >
              <Rocket className="w-3.5 h-3.5 text-amber-400 group-hover:-translate-y-0.5 transition-transform" />
              <span className="hidden lg:inline">REPLAY</span>
            </button>
          )}

          <button
            type="button"
            onClick={onResumeClick}
            className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/[0.08] hover:bg-emerald-500/20 text-emerald-300 font-mono text-xs tracking-wider transition-all duration-200 hover:shadow-[0_0_15px_rgba(118,255,3,0.25)] cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-emerald-400" />
            <span>RESUME</span>
          </button>

          {/* Phase 16: Compact Upper-Right Visitor HUD */}
          <div
            className="animate-fade-in inline-flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-lg border border-emerald-400/45 bg-[#070d14]/95 text-slate-100 font-mono text-[10px] sm:text-xs tracking-wider shadow-[0_0_18px_rgba(16,185,129,0.22)]"
            title={`Active Visitor Callsign: ${displayVisitor}`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981] animate-pulse shrink-0" />
            <span className="text-slate-400 hidden sm:inline">VISITOR:</span>
            <span className="text-emerald-300 font-bold max-w-[96px] sm:max-w-[140px] truncate">
              {displayVisitor}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
