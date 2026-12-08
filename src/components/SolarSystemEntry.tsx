import { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronRight, FastForward, Shield, Radio, AlertCircle, Volume2, VolumeX, RotateCcw, CheckCircle2, Rocket } from 'lucide-react';
import { CinematicSpaceflightScene } from './3d/CinematicSpaceflightScene';
import { WebGLErrorBoundary } from './common/WebGLErrorBoundary';
import { GithubIcon } from './icons/GithubIcon';
import { LinkedinIcon } from './icons/LinkedinIcon';
import { soundEngine } from '../utils/soundEngine';
import { trackVisitorArrival } from '../services/visitorNotification';
import { GiftBoxAndIDCard3D } from './3d/GiftBoxAndIDCard3D';

interface SolarSystemEntryProps {
  onComplete: (visitorName: string) => void;
  onPhaseAArrival?: (visitorName: string) => void;
  onProgressUpdate?: (stage: 'auth' | 'checklist' | 'countdown' | 'travel' | 'arrival', progress: number) => void;
  hide3DCanvas?: boolean;
}

const STORAGE_KEY = 'badal_visitor_name';

const CAPABILITIES = [
  'Business Analytics',
  'Generative AI',
  'Software Development',
  'Data Analytics',
  'AI Products',
  'Google Cloud',
];

// Sanitize pilot name input to prevent HTML/script injection
function sanitizePilotName(input: string): string {
  if (!input) return '';
  return input
    .replace(/<[^>]*>?/gm, '')
    .replace(/[<>'";`\\${}]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 24);
}

export function SolarSystemEntry({
  onComplete,
  onPhaseAArrival,
  onProgressUpdate,
  hide3DCanvas = false,
}: SolarSystemEntryProps) {
  // Stages: auth -> checklist -> countdown -> travel -> arrival
  const [stage, setStage] = useState<'auth' | 'checklist' | 'countdown' | 'travel' | 'arrival'>('auth');
  const [visitorName, setVisitorName] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY) || '';
    }
    return '';
  });
  const [inputVal, setInputVal] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY) || '';
    }
    return '';
  });
  const [validationError, setValidationError] = useState<string | null>(null);
  const [countdownVal, setCountdownVal] = useState<number>(3);
  const [isMuted, setIsMuted] = useState<boolean>(() => soundEngine.getMuted());

  const [flightProgress, setFlightProgress] = useState<number>(0);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [isWarpBoosting, setIsWarpBoosting] = useState(false);
  const animFrameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const latestPilotNameRef = useRef<string>(visitorName || inputVal || 'SPACE EXPLORER');
  const onPhaseAArrivalRef = useRef(onPhaseAArrival);

  useEffect(() => {
    latestPilotNameRef.current = sanitizePilotName(visitorName || inputVal) || 'SPACE EXPLORER';
  }, [visitorName, inputVal]);

  useEffect(() => {
    onPhaseAArrivalRef.current = onPhaseAArrival;
  }, [onPhaseAArrival]);

  // Check reduced motion preference
  const prefersReducedMotion = typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  const handleToggleSound = () => {
    const next = soundEngine.toggleMute();
    setIsMuted(next);
  };

  const handleAuthorize = useCallback(() => {
    const rawSanitized = sanitizePilotName(inputVal);
    const finalName = rawSanitized || 'SPACE EXPLORER';
    setValidationError(null);
    setVisitorName(finalName);
    try {
      localStorage.setItem(STORAGE_KEY, finalName);
      sessionStorage.setItem(STORAGE_KEY, finalName);
    } catch {
      // ignore
    }
    trackVisitorArrival(finalName);
    soundEngine.playConfirm();
    setStage('checklist');
  }, [inputVal]);

  // Replay launch sequence
  const handleReplay = () => {
    setFlightProgress(0);
    setCountdownVal(3);
    startTimeRef.current = null;
    soundEngine.playClick();
    setStage('checklist');
  };

  // Skip or immediately advance
  const handleSkip = useCallback(() => {
    const finalName = sanitizePilotName(visitorName || inputVal) || 'SPACE EXPLORER';
    try {
      localStorage.setItem(STORAGE_KEY, finalName);
      sessionStorage.setItem(STORAGE_KEY, finalName);
    } catch {
      // ignore
    }
    trackVisitorArrival(finalName);
    soundEngine.playConfirm();
    if (onPhaseAArrival) {
      onPhaseAArrival(finalName);
    } else {
      onComplete(finalName);
    }
  }, [visitorName, inputVal, onPhaseAArrival, onComplete]);

  // Transition from 'checklist' to 'countdown' after system checklist inspection
  useEffect(() => {
    if (stage === 'checklist') {
      const timer = setTimeout(() => {
        setCountdownVal(3);
        setStage('countdown');
      }, 2200);
      return () => clearTimeout(timer);
    }
  }, [stage]);

  // Countdown timer logic (3 -> 2 -> 1 -> IGNITION -> travel)
  useEffect(() => {
    if (stage !== 'countdown') return;

    soundEngine.playCountdownBeep(countdownVal === 1);

    if (countdownVal > 0) {
      const timer = setTimeout(() => {
        setCountdownVal((prev) => prev - 1);
      }, 850);
      return () => clearTimeout(timer);
    } else {
      // countdownVal is 0 (IGNITION)
      soundEngine.playLaunchIgnition();
      const launchTimer = setTimeout(() => {
        setStage('travel');
      }, 700);
      return () => clearTimeout(launchTimer);
    }
  }, [stage, countdownVal]);

  // Global key listener for Enter and Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleSkip();
      } else if (e.key === 'Enter') {
        if (stage === 'auth') {
          handleAuthorize();
        } else if (stage === 'checklist') {
          setCountdownVal(3);
          setStage('countdown');
        } else if (stage === 'arrival') {
          onComplete(visitorName || 'PILOT');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [stage, inputVal, visitorName, handleSkip, handleAuthorize, onComplete]);

  // Track mouse coordinates for 3D camera & ship banking
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { clientX, clientY, currentTarget } = e;
    const rect = currentTarget.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((clientY - rect.top) / rect.height - 0.5) * 2;
    setMouseOffset({ x, y });
  };

  // Scroll wheel to accelerate travel
  const handleWheel = (e: React.WheelEvent) => {
    if (stage !== 'travel') return;
    setFlightProgress((prev) => Math.min(1, Math.max(0, prev + (e.deltaY > 0 ? 0.05 : -0.02))));
  };

  // Automated cinematic timeline flight progression
  useEffect(() => {
    if (stage !== 'travel') return;

    const baseDuration = 6800; // 6.8 seconds cinematic flight
    let lastTime = performance.now();

    const loop = (now: number) => {
      if (!startTimeRef.current) startTimeRef.current = now;
      const delta = now - lastTime;
      lastTime = now;

      // Rate of progress (accelerated if warp boost active)
      const speedMultiplier = isWarpBoosting ? 2.6 : 1.0;
      const increment = (delta / baseDuration) * speedMultiplier;

      setFlightProgress((prev) => {
        const next = prev + increment;
        if (next >= 1.0) {
          if (onPhaseAArrivalRef.current) {
            onPhaseAArrivalRef.current(latestPilotNameRef.current);
          } else {
            setStage('arrival');
          }
          return 1.0;
        }
        if (next >= 0.95 && !onPhaseAArrivalRef.current) {
          setStage('arrival');
        }
        return next;
      });

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [stage, isWarpBoosting]);

  // Flight phase label calculation
  const getPhaseTelemetry = () => {
    if (flightProgress < 0.22) return { code: 'SCENE 02 // ROCKET LAUNCH', status: 'MAIN THRUSTERS IGNITED · ESCAPING EARTH ORBIT' };
    if (flightProgress < 0.72) return { code: 'SCENE 03 // SOLAR SYSTEM TRANSIT', status: 'PASSING SUN, MERCURY, VENUS, MARS, JUPITER, SATURN, URANUS, NEPTUNE' };
    if (flightProgress < 0.89) return { code: 'SCENE 04 // NEW WORLD & ENERGY PORTAL', status: 'VECTOR SHIFTING · ENTERING EMERALD ENERGY PORTAL' };
    return { code: "SCENE 05 // BADAL'S WORLD 2.0", status: 'PORTAL CLEARED · WELCOME ABOARD' };
  };

  const telemetry = getPhaseTelemetry();

  // Progress for the 3D scene:
  // - auth: docked on launch pad (0.02)
  // - checklist: systems priming on gantry (0.04)
  // - countdown: pre-ignition (0.06) or ignition roar (0.09)
  // - travel / arrival: dynamic flightProgress (up to 1.0)
  const sceneProgress =
    stage === 'auth'
      ? 0.02
      : stage === 'checklist'
      ? 0.04
      : stage === 'countdown'
      ? (countdownVal === 0 ? 0.09 : 0.06)
      : flightProgress;

  useEffect(() => {
    onProgressUpdate?.(stage, sceneProgress);
  }, [stage, sceneProgress, onProgressUpdate]);

  return (
    <div
      onMouseMove={handleMouseMove}
      onWheel={handleWheel}
      className={`fixed inset-0 z-50 overflow-hidden text-white select-none font-sans ${hide3DCanvas ? 'bg-transparent pointer-events-none' : 'bg-[#020408]'}`}
    >
      {/* 1. 3D Background Spacecraft Flight & Universe */}
      {!hide3DCanvas && (
        <WebGLErrorBoundary
          fallback={
            <div className="absolute inset-0 bg-gradient-to-b from-[#020408] via-[#050c18] to-[#020408] flex items-center justify-center font-mono text-emerald-400">
              [3D ENGINE FALLBACK // TRANSIT ACTIVE]
            </div>
          }
        >
          <CinematicSpaceflightScene
            stage={stage}
            flightProgress={sceneProgress}
            landingProgress={0}
            mouseOffset={mouseOffset}
            reducedMotion={prefersReducedMotion}
          />
        </WebGLErrorBoundary>
      )}

      {/* 1.5 PERSONALIZED 3D GIFT BOX & PHYSICAL ID CARD (Upper-Left Corner on Opening Stage) */}
      {(stage === 'auth' || stage === 'checklist') && (
        <GiftBoxAndIDCard3D
          visitorName={sanitizePilotName(inputVal || visitorName) || 'SPACE EXPLORER'}
          onLaunchJourney={handleAuthorize}
          reducedMotion={prefersReducedMotion}
        />
      )}

      {/* 2. Top Sovereign Command HUD */}
      <div className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between p-4 sm:p-6 bg-gradient-to-b from-[#020408]/90 via-[#020408]/40 to-transparent pointer-events-none">
        
        {/* Left: Vessel Telemetry */}
        <div className="flex flex-col gap-1 pointer-events-auto">
          <div className="inline-flex items-center gap-2">
            <span className="px-2.5 py-1 rounded border border-emerald-500/50 bg-emerald-500/15 text-emerald-400 font-mono text-xs font-bold tracking-wider flex items-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              BADAL&apos;S WORLD 2.0
            </span>
            <span className="text-slate-400 font-mono text-xs hidden sm:inline">
              // THE INTERACTIVE PROFESSIONAL UNIVERSE
            </span>
          </div>
          {stage === 'travel' && (
            <div className="font-mono text-[10px] text-slate-400 flex items-center gap-2">
              <span className="text-emerald-400 font-semibold">{telemetry.code}</span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400 hidden sm:inline">{telemetry.status}</span>
            </div>
          )}
        </div>

        {/* Right: Controls & Skip Action */}
        <div className="flex items-center gap-2.5 sm:gap-3 pointer-events-auto">
          {/* Sound Toggle Button */}
          <button
            onClick={handleToggleSound}
            className={`px-3 py-1.5 rounded-lg border font-mono text-xs tracking-wider transition-all flex items-center gap-1.5 backdrop-blur-md cursor-pointer ${
              !isMuted
                ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300'
                : 'border-white/15 bg-white/[0.04] text-slate-400 hover:text-white'
            }`}
            title={isMuted ? 'Turn Sound ON' : 'Turn Sound OFF'}
            aria-label={isMuted ? 'Turn Sound ON' : 'Turn Sound OFF'}
          >
            {isMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            )}
            <span className="hidden sm:inline">{isMuted ? 'SOUND OFF' : 'SOUND ON'}</span>
          </button>

          {stage === 'travel' && (
            <button
              onMouseDown={() => setIsWarpBoosting(true)}
              onMouseUp={() => setIsWarpBoosting(false)}
              onMouseLeave={() => setIsWarpBoosting(false)}
              className={`px-3 py-1.5 rounded-lg border font-mono text-xs tracking-wider transition-all flex items-center gap-1.5 ${
                isWarpBoosting
                  ? 'border-cyan-400 bg-cyan-500/25 text-cyan-300 shadow-[0_0_20px_rgba(0,229,255,0.4)]'
                  : 'border-white/15 bg-white/[0.04] text-slate-300 hover:border-emerald-400/50 hover:text-emerald-300'
              }`}
              title="Hold to accelerate travel"
            >
              <Radio className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
              <span>{isWarpBoosting ? 'WARP BOOST ON' : 'HOLD TO BOOST'}</span>
            </button>
          )}

          <button
            onClick={handleSkip}
            className="px-3.5 py-1.5 rounded-lg border border-white/20 bg-white/[0.04] hover:border-emerald-400/60 hover:bg-white/[0.08] text-slate-300 hover:text-white font-mono text-xs tracking-wider transition-all flex items-center gap-1.5 cursor-pointer"
            title="Skip directly to portfolio"
          >
            <span>SKIP (ESC)</span>
            <FastForward className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 3. STEP 01: PILOT AUTHORIZATION PROTOCOL (Spacecraft Console) */}
      {stage === 'auth' && (
        <div className="relative z-40 min-h-screen flex items-center justify-center p-4 pointer-events-none">
          <div className="max-w-lg w-full p-6 sm:p-8 rounded-2xl border border-emerald-500/30 bg-[#070b14]/90 backdrop-blur-2xl shadow-[0_25px_70px_rgba(0,0,0,0.95)] relative overflow-hidden pointer-events-auto">
            
            {/* Ambient Tech Glows */}
            <div className="absolute -top-24 -left-24 w-48 h-48 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-48 h-48 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />

            {/* Console HUD Corner Brackets */}
            <div className="absolute top-2 left-2 text-[10px] font-mono text-emerald-400/50">┌─ [SYS_AUTH]</div>
            <div className="absolute top-2 right-2 text-[10px] font-mono text-cyan-400/50">[CONSOLE_V1] ─┐</div>
            <div className="absolute bottom-2 left-2 text-[10px] font-mono text-slate-600">└─ [ORBITAL]</div>
            <div className="absolute bottom-2 right-2 text-[10px] font-mono text-slate-600">[SEC_OK] ─┘</div>

            <div className="relative z-10 flex flex-col text-left">
              
              {/* Header Status with BADAL SAHU TECHWORKS Crest */}
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="inline-flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span className="font-mono text-xs text-emerald-400 tracking-widest font-semibold uppercase">
                    BADAL SAHU TECHWORKS // LAUNCHPAD
                  </span>
                </div>
                <img
                  src={`${import.meta.env.BASE_URL}images/badal-sahu-techworks.jpg`}
                  alt="Badal Sahu Techworks"
                  className="w-11 h-11 rounded-full object-cover border border-cyan-400/60 shadow-[0_0_16px_rgba(0,229,255,0.4)] shrink-0"
                />
              </div>

              {/* Title & Brand */}
              <h1 className="text-3xl sm:text-4xl font-display font-black uppercase tracking-tight text-white mb-1 drop-shadow-[0_0_25px_rgba(255,255,255,0.25)]">
                BADAL&apos;S WORLD 2.0
              </h1>
              
              <div className="text-xs sm:text-sm font-display font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-lime-400 to-amber-300 uppercase tracking-widest mb-3">
                THE INTERACTIVE PROFESSIONAL UNIVERSE
              </div>

              <div className="flex items-center gap-2 font-mono text-xs text-cyan-400/90 mb-4">
                <Rocket className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                <span>ORIGIN: BADAL SAHU TECHWORKS &rarr; BADAL&apos;S WORLD</span>
              </div>

              <p className="text-xs text-slate-300 font-mono leading-relaxed mb-6 border-l-2 border-emerald-400/80 pl-3 bg-white/[0.02] py-1.5">
                Identify yourself to initialize orbital transit and personalize your arrival at Badal&apos;s Career World.
              </p>

              {/* Pilot Name Input Console Form */}
              <div className="mb-4">
                <label
                  htmlFor="pilot-name"
                  className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-2 font-semibold"
                >
                  Enter Pilot Call Sign / Name:
                </label>
                <div className="relative">
                  <input
                    id="pilot-name"
                    type="text"
                    value={inputVal}
                    onChange={(e) => {
                      setInputVal(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    placeholder="Enter your name (e.g. Maverick, Commander, Alex)"
                    maxLength={24}
                    className="w-full pl-4 pr-20 py-3.5 rounded-xl border border-emerald-500/40 bg-black/80 text-white font-mono text-sm placeholder:text-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all uppercase tracking-wider"
                    autoFocus
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-500 pointer-events-none">
                    [ENTER]
                  </div>
                </div>

                {/* HUD Validation Alert */}
                {validationError && (
                  <div className="mt-2.5 flex items-center gap-2 text-amber-400 bg-amber-950/40 border border-amber-500/40 px-3 py-1.5 rounded-md font-mono text-xs tracking-wider animate-pulse">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{validationError}</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3 mt-2">
                <button
                  onClick={handleAuthorize}
                  className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-mono text-sm font-black tracking-widest uppercase transition-all duration-300 shadow-[0_0_30px_rgba(16,185,129,0.45)] flex items-center justify-center gap-2 group hover:shadow-[0_0_45px_rgba(16,185,129,0.7)] cursor-pointer"
                >
                  <Rocket className="w-4 h-4 transition-transform group-hover:-translate-y-0.5" />
                  <span>ENTER MY WORLD &gt;</span>
                  <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>

                <button
                  onClick={handleSkip}
                  className="w-full py-2.5 px-4 rounded-lg border border-white/10 hover:border-white/30 text-slate-400 hover:text-white font-mono text-xs tracking-wider transition-colors cursor-pointer"
                >
                  DIRECT ORBITAL INSERTION (SKIP)
                </button>
              </div>

              <div className="mt-5 pt-3 border-t border-white/[0.08] text-center font-mono text-[10px] text-slate-500">
                SOVEREIGN COMMAND WORLD // BUSINESS · DATA · AI · SOFTWARE
              </div>

            </div>
          </div>
        </div>
      )}

      {/* 4. STEP 02: PRE-LAUNCH SYSTEMS VERIFICATION CHECKLIST */}
      {stage === 'checklist' && (
        <div className="relative z-40 min-h-screen flex items-center justify-center p-4 pointer-events-none">
          <div className="max-w-md w-full p-6 sm:p-8 rounded-2xl border border-cyan-500/40 bg-[#070b14]/95 backdrop-blur-2xl shadow-[0_0_50px_rgba(0,229,255,0.25)] relative overflow-hidden animate-fade-in pointer-events-auto">
            
            {/* Mission Console Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
              <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs tracking-widest uppercase">
                <Rocket className="w-4 h-4 text-cyan-400 animate-pulse" />
                <span>MISSION CONSOLE // PRE-LAUNCH</span>
              </div>
              <span className="font-mono text-[10px] text-emerald-400 bg-emerald-500/15 border border-emerald-500/40 px-2 py-0.5 rounded">
                SYSTEMS OK
              </span>
            </div>

            {/* Pilot Credentials Display */}
            <div className="font-mono text-xs text-slate-300 space-y-2 mb-5 bg-black/70 p-4 rounded-xl border border-white/10">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">PILOT CALLSIGN</span>
                <span className="text-emerald-400 font-bold tracking-wider text-sm">{visitorName.toUpperCase()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">EXPEDITION</span>
                <span className="text-white font-semibold">BADAL // 001 CAREER WORLD</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">DEPARTURE</span>
                <span className="text-cyan-400 font-semibold">ORBITAL LAUNCHPAD ALPHA</span>
              </div>
            </div>

            {/* Verification Checklist */}
            <div className="space-y-2 mb-6 font-mono text-xs">
              <div className="text-[11px] text-slate-400 uppercase tracking-wider mb-2">
                Automated Systems Checklist:
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-white/[0.03] border border-white/[0.06]">
                <span className="text-slate-300 flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Rocket Ion Propulsion Coils
                </span>
                <span className="text-emerald-400 text-[10px] font-bold">PRIMED</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-white/[0.03] border border-white/[0.06]">
                <span className="text-slate-300 flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Orbital Gateway Trajectory
                </span>
                <span className="text-emerald-400 text-[10px] font-bold">LOCKED</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-white/[0.03] border border-white/[0.06]">
                <span className="text-slate-300 flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Atmospheric Heat Shielding
                </span>
                <span className="text-emerald-400 text-[10px] font-bold">NOMINAL</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-white/[0.03] border border-white/[0.06]">
                <span className="text-slate-300 flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Launch Platform Clamps
                </span>
                <span className="text-cyan-400 text-[10px] font-bold animate-pulse">RELEASING</span>
              </div>
            </div>

            {/* Manual Advance Button */}
            <button
              onClick={() => {
                setCountdownVal(3);
                setStage('countdown');
              }}
              className="w-full py-3 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono text-xs font-bold tracking-widest uppercase transition-all shadow-[0_0_20px_rgba(0,229,255,0.4)] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>COMMENCE COUNTDOWN &gt;</span>
            </button>
          </div>
        </div>
      )}

      {/* 5. STEP 03: ANIMATED COUNTDOWN */}
      {stage === 'countdown' && (
        <div className="relative z-40 min-h-screen flex items-center justify-center p-4 pointer-events-none">
          <div className="text-center flex flex-col items-center">
            <div className="font-mono text-xs text-cyan-400 tracking-widest uppercase mb-4 animate-pulse">
              [ LAUNCH SEQUENCE ENGAGED ]
            </div>

            {/* Huge Glowing Countdown Digits */}
            <div className="my-2">
              {countdownVal > 0 ? (
                <div className="text-7xl sm:text-9xl font-display font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-cyan-300 to-cyan-500 drop-shadow-[0_0_60px_rgba(0,229,255,0.8)] animate-scale-in">
                  {countdownVal}
                </div>
              ) : (
                <div className="text-5xl sm:text-7xl font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-amber-300 to-red-500 drop-shadow-[0_0_70px_rgba(16,185,129,0.9)] animate-pulse">
                  IGNITION!
                </div>
              )}
            </div>

            <div className="font-mono text-xs sm:text-sm text-slate-300 mt-4 tracking-widest">
              T-MINUS 00:0{countdownVal} &bull; PILOT {visitorName.toUpperCase()}
            </div>

            <p className="font-mono text-[11px] text-slate-500 mt-2">
              {countdownVal > 0 ? 'IGNITING MAIN THRUSTERS...' : 'ROCKET CLAMPS RELEASED \u2022 LIFTOFF!'}
            </p>
          </div>
        </div>
      )}

      {/* 5. Flight Progress Scrubber (Bottom HUD during flight) */}
      {stage === 'travel' && (
        <div className="absolute bottom-6 left-6 right-6 z-30 flex flex-col gap-2 max-w-xl mx-auto pointer-events-auto">
          <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              DESTINATION: BADAL // 001 CAREER WORLD
            </span>
            <span>{Math.round(flightProgress * 100)}% COMPLETE</span>
          </div>

          {/* Progress Track */}
          <div className="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden border border-white/10">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 via-cyan-400 to-emerald-300 transition-all duration-150 shadow-[0_0_12px_rgba(16,185,129,0.8)]"
              style={{ width: `${flightProgress * 100}%` }}
            />
          </div>

          <div className="flex items-center justify-between font-mono text-[9px] text-slate-500">
            <span>PILOT: {visitorName.toUpperCase()}</span>
            <span className="hidden sm:inline">USE MOUSE TO PILOT · SCROLL TO ACCELERATE</span>
          </div>
        </div>
      )}

      {/* 6. STEP 04 - 07: CLEAN CINEMATIC HERO COMPOSITION */}
      {stage === 'arrival' && (
        <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-gradient-to-b from-[#020408]/80 via-transparent to-[#020408]/90 pointer-events-none">
          
          {/* Top Left Expedition HUD Status */}
          <div className="absolute top-4 sm:top-6 left-4 sm:left-6 z-50 pointer-events-auto flex items-center gap-2">
            <span className="px-2.5 py-1 rounded border border-emerald-500/50 bg-emerald-500/15 text-emerald-400 font-mono text-xs font-bold tracking-wider flex items-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              BADAL // 001
            </span>
            <span className="text-slate-400 font-mono text-xs">
              // CAREER WORLD EXPEDITION
            </span>
          </div>

          {/* Central Hero Stage (Text Legibility Frame) */}
          <div className="max-w-2xl w-full text-center flex flex-col items-center pointer-events-auto select-none p-6 sm:p-10 rounded-3xl bg-[#040812]/85 backdrop-blur-md border border-white/[0.08] shadow-[0_25px_80px_rgba(0,0,0,0.9)] animate-fade-in my-auto">
            
            {/* 1. Large Prominent Personalized Welcome */}
            <div className="mb-1">
              <div className="font-mono text-xs text-emerald-400 tracking-[0.28em] uppercase mb-1">
                WELCOME ABOARD, {(visitorName || 'SPACE EXPLORER').toUpperCase()}
              </div>
              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-display font-extrabold uppercase tracking-tight text-white drop-shadow-[0_0_35px_rgba(255,255,255,0.25)]">
                WELCOME TO BADAL&apos;S WORLD
              </h2>
              <div className="mt-2 font-mono text-sm sm:text-base text-amber-300 font-bold tracking-widest uppercase">
                YOUR JOURNEY STARTS HERE.
              </div>
            </div>

            {/* 2. Centered "TO" */}
            <div className="my-2">
              <span className="font-mono text-base sm:text-lg text-cyan-400 font-bold uppercase tracking-[0.35em] opacity-90 drop-shadow-[0_0_10px_rgba(6,182,212,0.5)]">
                TO
              </span>
            </div>

            {/* 3. Main Large Central Branding */}
            <div className="mb-5">
              <h1 className="text-5xl sm:text-7xl lg:text-8xl font-display font-black uppercase tracking-tight text-white leading-none">
                BADAL // 001
              </h1>
              <h3 className="text-3xl sm:text-5xl lg:text-6xl font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-cyan-400 to-emerald-300 uppercase tracking-widest mt-1 drop-shadow-[0_0_30px_rgba(16,185,129,0.35)]">
                CAREER WORLD
              </h3>
            </div>

            {/* 4. Supporting Tagline */}
            <p className="text-sm sm:text-base lg:text-lg font-medium text-slate-200 max-w-xl mx-auto leading-relaxed mb-6 font-mono">
              Building at the intersection of Business, Data, AI &amp; Software.
            </p>

            {/* 5. Core Capability Pills (2 Clean Rows of 3) */}
            <div className="flex flex-col gap-2 max-w-xl w-full mb-8">
              {/* Row 1 */}
              <div className="flex flex-wrap justify-center gap-2">
                {CAPABILITIES.slice(0, 3).map((cap) => (
                  <span
                    key={cap}
                    className="px-3 py-1.5 rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 font-mono text-xs tracking-wider"
                  >
                    {cap}
                  </span>
                ))}
              </div>
              {/* Row 2 */}
              <div className="flex flex-wrap justify-center gap-2">
                {CAPABILITIES.slice(3, 6).map((cap) => (
                  <span
                    key={cap}
                    className="px-3 py-1.5 rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 font-mono text-xs tracking-wider"
                  >
                    {cap}
                  </span>
                ))}
              </div>
            </div>

            {/* 6. Action Buttons: Enter Career World & Replay Launch */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
              <button
                onClick={() => onComplete(visitorName || 'PILOT')}
                className="w-full sm:w-auto px-8 sm:px-10 py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-sm sm:text-base font-bold tracking-widest uppercase transition-all duration-300 shadow-[0_0_35px_rgba(16,185,129,0.55)] hover:shadow-[0_0_55px_rgba(16,185,129,0.85)] flex items-center justify-center gap-3 transform hover:-translate-y-0.5 active:translate-y-0 group cursor-pointer"
              >
                <span>ENTER CAREER WORLD &gt;</span>
                <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                onClick={handleReplay}
                className="w-full sm:w-auto px-5 py-4 rounded-xl border border-white/20 bg-white/[0.05] hover:bg-white/[0.1] hover:border-cyan-400/60 text-slate-300 hover:text-white font-mono text-xs sm:text-sm font-semibold tracking-wider uppercase transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
                title="Replay launch sequence"
              >
                <RotateCcw className="w-4 h-4 text-cyan-400" />
                <span>REPLAY LAUNCH</span>
              </button>
            </div>

            {/* 7. Journey Message */}
            <p className="text-xs sm:text-sm text-slate-300/90 font-mono text-center max-w-xl mx-auto mt-4 mb-4 leading-relaxed tracking-wide">
              How was your journey to reach BADAL // 001 Career World? Have a nice day ahead.
            </p>

            {/* 8. Social Profile Links: LinkedIn (left) & GitHub (right) */}
            <div className="flex items-center justify-center gap-5 sm:gap-8 mb-4">
              <a
                href="https://www.linkedin.com/in/badalsahu200ns"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/15 bg-white/[0.04] hover:border-cyan-400/70 hover:bg-cyan-500/10 text-slate-300 hover:text-cyan-300 font-mono text-xs tracking-wider transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-[0_0_15px_rgba(6,182,212,0.3)] cursor-pointer group"
                title="Open Badal's LinkedIn Profile"
              >
                <LinkedinIcon className="w-4 h-4 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
                <span className="font-semibold">LinkedIn</span>
              </a>

              <a
                href="https://github.com/badalsahu200ns-png"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/15 bg-white/[0.04] hover:border-emerald-400/70 hover:bg-emerald-500/10 text-slate-300 hover:text-emerald-300 font-mono text-xs tracking-wider transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-[0_0_15px_rgba(16,185,129,0.3)] cursor-pointer group"
                title="Open Badal's GitHub Profile"
              >
                <GithubIcon className="w-4 h-4 text-emerald-400 group-hover:text-emerald-300 transition-colors" />
                <span className="font-semibold">GitHub</span>
              </a>
            </div>

            {/* 9. Skip & Accessibility Advance Prompt */}
            <p className="font-mono text-[10px] sm:text-xs text-slate-500 uppercase tracking-widest">
              PRESS ESCAPE OR ENTER TO ADVANCE IMMEDIATELY
            </p>

          </div>
        </div>
      )}
    </div>
  );
}

export default SolarSystemEntry;
