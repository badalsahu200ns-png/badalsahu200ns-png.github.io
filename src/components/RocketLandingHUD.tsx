import { useEffect, useRef } from 'react';
import { Radio, CheckCircle2, FastForward } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface RocketLandingHUDProps {
  progress: number; // 0.0 to 1.0
  visitorName?: string;
  onComplete: () => void;
  onSkip?: () => void;
}

export function RocketLandingHUD({ progress, visitorName = 'PILOT', onComplete, onSkip }: RocketLandingHUDProps) {
  const hasPlayedTouchdownRef = useRef(false);

  useEffect(() => {
    if (progress >= 0.88 && !hasPlayedTouchdownRef.current) {
      hasPlayedTouchdownRef.current = true;
      soundEngine.playTouchdown();
    }
  }, [progress]);

  useEffect(() => {
    if (progress >= 1.0) {
      const timer = setTimeout(() => {
        onComplete();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [progress, onComplete]);

  // Telemetry phase calculation
  const getLandingTelemetry = () => {
    if (progress < 0.32) {
      return {
        stage: 'PHASE 01 // ATMOSPHERIC ENTRY',
        status: 'THERMAL SHIELD: ACTIVE &bull; MACH 18 RE-ENTRY VECTOR',
        alert: 'DESCENT TRAJECTORY LOCKED',
        color: 'text-amber-400',
      };
    }
    if (progress < 0.68) {
      return {
        stage: 'PHASE 02 // BADAL TOWER VECTOR ALIGNMENT',
        status: 'CORRIDOR BEACONS LOCKED &bull; RETRO-THRUST ENGAGED',
        alert: 'GUIDANCE MARKERS ACQUIRED',
        color: 'text-cyan-400',
      };
    }
    if (progress < 0.88) {
      return {
        stage: 'PHASE 03 // TERMINAL APPROACH & GEAR DEPLOYMENT',
        status: 'HYDRAULIC STRUTS LOCKED &bull; VELOCITY: 4.2 M/S',
        alert: 'PLATFORM ALPHA DOCKING SENSORS ENGAGED',
        color: 'text-teal-400',
      };
    }
    return {
      stage: 'PHASE 04 // TOUCHDOWN CONFIRMED',
      status: 'VESSEL SECURED &bull; STABILIZERS LOCKED ON BADAL TOWER',
      alert: 'SOVEREIGN COMMAND HUB INITIALIZED',
      color: 'text-emerald-400',
    };
  };

  const telemetry = getLandingTelemetry();

  return (
    <div className="fixed inset-0 z-40 pointer-events-none select-none font-sans overflow-hidden">
      
      {/* 1. TOP TELEMETRY HUD BAR */}
      <div className="absolute top-4 sm:top-6 left-4 sm:left-6 right-4 sm:right-6 flex items-center justify-between pointer-events-auto">
        
        {/* Left: Vessel telemetry status */}
        <div className="flex flex-col gap-1 p-3 rounded-xl bg-[#05070a]/80 backdrop-blur-md border border-white/10 shadow-lg">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span className="font-mono text-xs font-bold text-white tracking-wider">
              BADAL TOWER // AUTOMATED LANDING CORRIDOR
            </span>
          </div>
          <div className="font-mono text-[11px] text-slate-300 flex items-center gap-2">
            <span className={telemetry.color}>{telemetry.stage}</span>
            <span className="text-slate-600">|</span>
            <span dangerouslySetInnerHTML={{ __html: telemetry.status }} />
          </div>
        </div>

        {/* Right: Skip button */}
        {onSkip && (
          <button
            onClick={onSkip}
            className="px-3.5 py-2 rounded-xl border border-white/20 bg-[#05070a]/80 hover:bg-white/10 text-slate-300 hover:text-white font-mono text-xs tracking-wider transition-all flex items-center gap-1.5 cursor-pointer backdrop-blur-md shadow-lg"
          >
            <span>SKIP (ESC)</span>
            <FastForward className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* 2. CENTER APPROACH GUIDANCE RETICLE */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-full border border-cyan-400/25 flex items-center justify-center animate-pulse">
          {/* Outer crosshairs */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-6 bg-cyan-400/50" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0.5 h-6 bg-cyan-400/50" />
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-6 h-0.5 bg-cyan-400/50" />
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-6 h-0.5 bg-cyan-400/50" />

          {/* Inner targeting ring */}
          <div className="w-32 h-32 rounded-full border border-emerald-400/40 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          </div>

          <div className="absolute bottom-4 font-mono text-[10px] text-cyan-300/80 tracking-widest uppercase">
            TARGET: DECK ALPHA // 450M
          </div>
        </div>
      </div>

      {/* 3. TOUCHDOWN CONFIRMATION BANNER (Reveals at touchdown) */}
      {progress >= 0.85 && (
        <div className="absolute inset-x-0 bottom-24 flex items-center justify-center p-4">
          <div className="p-4 sm:p-6 rounded-2xl border border-emerald-400/60 bg-[#040812]/92 backdrop-blur-xl shadow-[0_0_50px_rgba(16,185,129,0.4)] flex items-center gap-4 animate-scale-in max-w-lg pointer-events-auto">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-7 h-7 text-emerald-400" />
            </div>
            <div>
              <div className="font-mono text-xs font-bold text-emerald-400 tracking-widest uppercase">
                A NEW WORLD. A NEW EXPLORATION. &bull; PILOT: {visitorName.toUpperCase()}
              </div>
              <h3 className="text-lg sm:text-xl font-display font-black text-white uppercase tracking-tight">
                WELCOME TO BADAL&apos;S WORLD
              </h3>
              <p className="font-mono text-[11px] text-slate-300 mt-0.5">
                Touchdown at Badal Tower &bull; Initializing BADAL // 001 Professional Operating System...
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 4. BOTTOM LANDING PROGRESS SCRUBBER */}
      <div className="absolute bottom-6 left-6 right-6 max-w-xl mx-auto flex flex-col gap-2 pointer-events-auto">
        <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
          <span className="flex items-center gap-1.5 text-cyan-400 font-semibold">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            APPROACH CORRIDOR: BADAL TOWER
          </span>
          <span className="text-emerald-400 font-bold">{Math.round(progress * 100)}% COMPLETE</span>
        </div>

        {/* Progress Track */}
        <div className="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden border border-white/10">
          <div
            className="h-full bg-gradient-to-r from-amber-400 via-cyan-400 to-emerald-400 transition-all duration-100 shadow-[0_0_15px_rgba(16,185,129,0.8)]"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>

    </div>
  );
}

export default RocketLandingHUD;
