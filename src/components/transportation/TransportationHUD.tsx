import { useState } from 'react';
import {
  FastForward,
  Radio,
  Navigation,
  Volume2,
  VolumeX,
  Shield,
  Gauge,
  Camera,
  ChevronLeft,
  ChevronRight,
  OctagonAlert,
} from 'lucide-react';
import {
  type DestinationConfig,
  type CameraMode,
  CAMERA_MODE_LABELS,
  TRANSPORTATION_MODE_LIST,
  getJourneyStage,
} from './TransportationConfig';
import { soundEngine } from '../../utils/soundEngine';

export interface VehicleControlInput {
  accel: boolean;
  decel: boolean;
  left: boolean;
  right: boolean;
  brake: boolean;
}

interface TransportationHUDProps {
  config: DestinationConfig;
  visitorName?: string;
  progress: number; // 0 to 1
  cameraMode: CameraMode;
  isBoosting: boolean;
  onSetBoosting: (boosting: boolean) => void;
  onCycleCamera: () => void;
  onControlChange: (key: keyof VehicleControlInput, active: boolean) => void;
  onSkip: () => void;
  onSelectMode?: (destinationId: string) => void;
}

const STAGE_PILLS = [
  { id: 'VEHICLE_ARRIVAL', short: '1.ARRIVAL' },
  { id: 'BOARDING', short: '2.BOARD' },
  { id: 'ENTRY', short: '3.ENTRY' },
  { id: 'RIDING', short: '4.RIDE' },
  { id: 'JOURNEY', short: '5.JOURNEY' },
  { id: 'ARRIVAL', short: '6.DOCK' },
  { id: 'EXIT', short: '7.EXIT' },
  { id: 'DESTINATION_REVEAL', short: '8.REVEAL' },
] as const;

export function TransportationHUD({
  config,
  visitorName = 'PILOT',
  progress,
  cameraMode,
  isBoosting,
  onSetBoosting,
  onCycleCamera,
  onControlChange,
  onSkip,
  onSelectMode,
}: TransportationHUDProps) {
  const percent = Math.min(100, Math.round(progress * 100));
  const durationSec = (config.durationMs || 9000) / 1000;
  const elapsedSec = (progress * durationSec).toFixed(1);
  const [isMuted, setIsMuted] = useState(() => soundEngine.getMuted());
  const [volume, setVolume] = useState(() => Math.round(soundEngine.getMasterVolume() * 100));

  const stageInfo = getJourneyStage(progress);
  const activeStageIdx = STAGE_PILLS.findIndex((s) => s.id === stageInfo.id);

  const handleToggleSound = () => {
    const next = soundEngine.toggleMute();
    setIsMuted(next);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    setVolume(val);
    soundEngine.setMasterVolume(val / 100);
    if (val > 0 && isMuted) {
      soundEngine.setMuted(false);
      setIsMuted(false);
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none z-30 select-none flex flex-col justify-between p-3 sm:p-5 lg:p-6 font-sans">
      {/* 1. TOP HEADER HUD */}
      <div className="flex flex-col gap-2.5 pointer-events-auto">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          {/* Left: Vessel, Mission & Pilot Telemetry */}
          <div className="flex flex-col gap-1">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span
                className="px-2.5 py-1 rounded border font-mono text-xs font-bold tracking-wider flex items-center gap-1.5 shadow-lg backdrop-blur-md"
                style={{
                  borderColor: `${config.primaryColor}80`,
                  backgroundColor: `${config.primaryColor}20`,
                  color: config.primaryColor,
                }}
              >
                <span
                  className="w-2 h-2 rounded-full animate-ping"
                  style={{ backgroundColor: config.primaryColor }}
                />
                {config.missionLabel}
              </span>
              <span className="px-2 py-0.5 rounded border border-cyan-500/30 bg-black/50 text-cyan-300 font-mono text-[10px] tracking-wider">
                PILOT: {visitorName.toUpperCase()}
              </span>
            </div>

            <div className="font-mono text-[11px] text-slate-300 flex items-center gap-2">
              <Navigation className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-semibold" style={{ color: config.primaryColor }}>
                {config.vehicleName}
              </span>
              <span className="text-slate-600 hidden md:inline">|</span>
              <span className="text-slate-400 hidden md:inline">{config.arrivalStation}</span>
            </div>
          </div>

          {/* Right: Controls (Audio, Camera Mode, Boost & Skip Journey) */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Audio Controls */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl border border-white/15 bg-black/60 backdrop-blur-md shadow-lg">
              <button
                onClick={handleToggleSound}
                className={`px-2 py-1.5 rounded-lg border font-mono text-xs tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                  !isMuted
                    ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300'
                    : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                }`}
                title={isMuted ? 'Turn Sound ON' : 'Turn Sound OFF'}
                aria-label={isMuted ? 'Turn Sound ON' : 'Turn Sound OFF'}
              >
                {isMuted ? (
                  <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                )}
                <span className="hidden xl:inline">{isMuted ? 'MUTED' : `${volume}%`}</span>
              </button>
              <input
                type="range"
                min="0"
                max="100"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-12 sm:w-16 h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-400 mx-1 hidden sm:block"
                title={`Master Volume: ${volume}%`}
                aria-label="Master Volume Slider"
              />
            </div>

            {/* 5-Mode Camera Switcher */}
            <button
              onClick={onCycleCamera}
              className="px-3 py-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 font-mono text-[11px] tracking-wider transition-all flex items-center gap-1.5 backdrop-blur-md shadow-lg cursor-pointer"
              title="Switch Camera Perspective (Key C)"
            >
              <Camera className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">{CAMERA_MODE_LABELS[cameraMode]}</span>
              <kbd className="px-1 py-0.2 rounded bg-black/40 text-[9px] border border-white/15">C</kbd>
            </button>

            {/* Boost / Accelerate */}
            <button
              onMouseDown={() => onSetBoosting(true)}
              onMouseUp={() => onSetBoosting(false)}
              onMouseLeave={() => onSetBoosting(false)}
              onTouchStart={() => onSetBoosting(true)}
              onTouchEnd={() => onSetBoosting(false)}
              className={`px-3 py-1.5 rounded-xl border font-mono text-xs tracking-wider transition-all flex items-center gap-1.5 backdrop-blur-md shadow-lg cursor-pointer ${
                isBoosting
                  ? 'border-emerald-400 bg-emerald-500/30 text-emerald-200 shadow-[0_0_25px_rgba(16,185,129,0.45)] scale-105'
                  : 'border-white/15 bg-black/60 text-slate-300 hover:border-white/30 hover:bg-black/80'
              }`}
              title="Hold W or Click to Accelerate"
            >
              <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
              <span className="font-semibold hidden sm:inline">{isBoosting ? 'TURBO ON' : 'ACCEL'}</span>
            </button>

            {/* Skip Journey */}
            <button
              onClick={onSkip}
              className="px-3.5 py-1.5 rounded-xl border border-white/25 bg-black/70 hover:border-emerald-400 hover:bg-emerald-500/20 text-white font-mono text-xs tracking-wider transition-all flex items-center gap-1.5 backdrop-blur-md shadow-lg group cursor-pointer"
              title="Skip Journey directly to Destination"
            >
              <span>SKIP JOURNEY</span>
              <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] text-slate-400 border border-white/15 hidden md:inline">
                ESC
              </kbd>
              <FastForward className="w-3.5 h-3.5 text-emerald-400 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* 9-Mode Fast Switcher Bar */}
        {onSelectMode && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest whitespace-nowrap mr-1 hidden sm:inline">
              FLEET:
            </span>
            {TRANSPORTATION_MODE_LIST.map((mode) => {
              const isActive = mode.id === config.id;
              return (
                <button
                  key={mode.id}
                  onClick={() => onSelectMode(mode.id)}
                  className={`px-2 py-1 rounded-lg border font-mono text-[10px] whitespace-nowrap transition-all cursor-pointer backdrop-blur-md flex items-center gap-1 ${
                    isActive
                      ? 'border-cyan-400 bg-cyan-500/30 text-cyan-200 font-bold shadow-[0_0_12px_rgba(0,229,255,0.3)]'
                      : 'border-white/10 bg-black/50 text-slate-400 hover:text-white hover:border-white/30 hover:bg-black/70'
                  }`}
                  title={`Switch to ${mode.mission} (${mode.label})`}
                >
                  <span className="opacity-60">[{mode.tab}]</span>
                  <span>{mode.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. RIGHT-SIDE STORY & VEHICLE NARRATIVE PANEL */}
      <div className="hidden md:block absolute top-28 right-4 sm:right-6 lg:right-8 z-30 max-w-xs sm:max-w-sm pointer-events-auto">
        <div className="p-3.5 rounded-xl bg-[#050914]/75 backdrop-blur-md border border-white/10 shadow-2xl">
          <div
            className="flex items-center justify-between gap-2 text-[10px] font-mono tracking-widest uppercase mb-1.5"
            style={{ color: config.primaryColor }}
          >
            <span className="flex items-center gap-1.5 font-bold">
              <Shield className="w-3.5 h-3.5" />
              <span>CHAPTER {config.tabNumber}</span>
            </span>
            <span className="text-[9px] px-1.5 py-0.5 rounded border border-white/10 bg-white/[0.04] text-slate-300">
              {config.vehicleRole}
            </span>
          </div>

          <p className="text-xs text-slate-200 font-mono leading-relaxed mb-2">
            &ldquo;{config.story}&rdquo;
          </p>

          <div className="pt-1.5 border-t border-white/[0.08] flex items-center justify-between font-mono text-[9px] text-slate-400">
            <span className="text-cyan-400 font-semibold">{config.speedLabel}</span>
            <span className="text-emerald-400">GLB + MIXER ACTIVE</span>
          </div>
        </div>
      </div>

      {/* 3. BOTTOM CONTROLS + 8-STAGE RIDER PROGRESS */}
      <div className="w-full max-w-4xl mx-auto flex flex-col gap-2.5 pointer-events-auto">
        {/* Interactive Desktop & Mobile Touch Steering / Throttle Bar */}
        <div className="flex items-center justify-between gap-2">
          {/* Left/Right Steering Touch Pad */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onMouseDown={() => onControlChange('left', true)}
              onMouseUp={() => onControlChange('left', false)}
              onMouseLeave={() => onControlChange('left', false)}
              onTouchStart={(e) => {
                e.preventDefault();
                onControlChange('left', true);
              }}
              onTouchEnd={() => onControlChange('left', false)}
              className="px-3 py-2 rounded-xl border border-white/20 bg-black/70 active:bg-cyan-500/30 active:border-cyan-400 text-white font-mono text-xs flex items-center gap-1 backdrop-blur-md cursor-pointer"
              aria-label="Turn Left"
            >
              <ChevronLeft className="w-4 h-4 text-cyan-400" />
              <span className="hidden sm:inline">A</span>
            </button>
            <button
              type="button"
              onMouseDown={() => onControlChange('right', true)}
              onMouseUp={() => onControlChange('right', false)}
              onMouseLeave={() => onControlChange('right', false)}
              onTouchStart={(e) => {
                e.preventDefault();
                onControlChange('right', true);
              }}
              onTouchEnd={() => onControlChange('right', false)}
              className="px-3 py-2 rounded-xl border border-white/20 bg-black/70 active:bg-cyan-500/30 active:border-cyan-400 text-white font-mono text-xs flex items-center gap-1 backdrop-blur-md cursor-pointer"
              aria-label="Turn Right"
            >
              <span className="hidden sm:inline">D</span>
              <ChevronRight className="w-4 h-4 text-cyan-400" />
            </button>
          </div>

          {/* Center Desktop Keyboard Guide */}
          <div className="hidden lg:flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-black/65 border border-white/10 font-mono text-[10px] text-slate-300 backdrop-blur-md">
            <span><kbd className="text-emerald-400 font-bold">W/S</kbd> SPEED</span>
            <span className="text-slate-600">&bull;</span>
            <span><kbd className="text-cyan-400 font-bold">A/D</kbd> STEER</span>
            <span className="text-slate-600">&bull;</span>
            <span><kbd className="text-amber-400 font-bold">SPACE</kbd> HOVER BRAKE</span>
            <span className="text-slate-600">&bull;</span>
            <span><kbd className="text-purple-400 font-bold">C</kbd> CAMERA</span>
          </div>

          {/* Right Mobile/Touch Brake & Accelerate Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onMouseDown={() => onControlChange('brake', true)}
              onMouseUp={() => onControlChange('brake', false)}
              onMouseLeave={() => onControlChange('brake', false)}
              onTouchStart={(e) => {
                e.preventDefault();
                onControlChange('brake', true);
              }}
              onTouchEnd={() => onControlChange('brake', false)}
              className="px-3 py-2 rounded-xl border border-amber-500/40 bg-black/70 active:bg-amber-500/30 text-amber-300 font-mono text-[11px] font-bold flex items-center gap-1 backdrop-blur-md cursor-pointer"
              aria-label="Brake or Hover Stop"
            >
              <OctagonAlert className="w-3.5 h-3.5" />
              <span>BRAKE</span>
            </button>
            <button
              type="button"
              onMouseDown={() => onControlChange('accel', true)}
              onMouseUp={() => onControlChange('accel', false)}
              onMouseLeave={() => onControlChange('accel', false)}
              onTouchStart={(e) => {
                e.preventDefault();
                onControlChange('accel', true);
              }}
              onTouchEnd={() => onControlChange('accel', false)}
              className="px-3 py-2 rounded-xl border border-emerald-500/50 bg-emerald-500/20 active:bg-emerald-500/40 text-emerald-300 font-mono text-[11px] font-bold flex items-center gap-1 backdrop-blur-md cursor-pointer sm:hidden"
              aria-label="Accelerate"
            >
              <span>GO</span>
            </button>
          </div>
        </div>

        {/* 8-Stage Rider Journey Pills */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-1">
          {STAGE_PILLS.map((st, idx) => {
            const isCurrent = idx === activeStageIdx;
            const isCompleted = idx < activeStageIdx;
            return (
              <div
                key={st.id}
                className={`px-1.5 py-1 rounded text-center font-mono text-[9px] border transition-all truncate ${
                  isCurrent
                    ? 'border-cyan-400 bg-cyan-500/25 text-white font-bold shadow-[0_0_10px_rgba(0,229,255,0.3)]'
                    : isCompleted
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : 'border-white/10 bg-black/50 text-slate-500'
                }`}
              >
                {st.short}
              </div>
            );
          })}
        </div>

        {/* Progress Telemetry & Bar */}
        <div className="flex items-center justify-between font-mono text-[11px] text-slate-300">
          <span className="flex items-center gap-2">
            <Gauge className="w-3.5 h-3.5" style={{ color: config.primaryColor }} />
            <span className="font-semibold" style={{ color: config.primaryColor }}>
              {stageInfo.label}
            </span>
          </span>
          <span className="font-bold tracking-wider" style={{ color: config.primaryColor }}>
            {elapsedSec}s / {durationSec.toFixed(1)}s &bull; {percent}%
          </span>
        </div>

        <div className="w-full h-2 rounded-full bg-black/80 overflow-hidden border border-white/15 backdrop-blur-md shadow-inner">
          <div
            className="h-full transition-all duration-100 rounded-full"
            style={{
              width: `${percent}%`,
              background: `linear-gradient(90deg, ${config.primaryColor}, ${config.accentColor || config.primaryColor})`,
              boxShadow: `0 0 15px ${config.primaryColor}`,
            }}
          />
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
          <span className="truncate max-w-[72%] text-slate-300">{stageInfo.description}</span>
          <span className="text-slate-500 hidden sm:inline">CAM: {CAMERA_MODE_LABELS[cameraMode]}</span>
        </div>
      </div>
    </div>
  );
}

export default TransportationHUD;
