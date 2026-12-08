import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { CinematicBackground } from './components/CinematicBackground';
import { SolarSystemEntry } from './components/SolarSystemEntry';
import { HudHeader } from './components/HudHeader';
import { HudFooter } from './components/HudFooter';
import { GameTitleScreen } from './components/GameTitleScreen';
import { WorldNavigationHub } from './components/WorldNavigationHub';
import { RocketLandingHUD } from './components/RocketLandingHUD';
import { ResumeModal } from './components/ResumeModal';
import { CinematicSpaceflightScene, type CinematicFlightStage } from './components/3d/CinematicSpaceflightScene';
import { WebGLErrorBoundary } from './components/common/WebGLErrorBoundary';
import { trackVisitorArrival } from './services/visitorNotification';
import { soundEngine } from './utils/soundEngine';

const ProfileView = lazy(() => import('./components/views/ProfileView').then(m => ({ default: m.ProfileView })));
const InternshipsView = lazy(() => import('./components/views/InternshipsView').then(m => ({ default: m.InternshipsView })));
const ExperienceView = lazy(() => import('./components/views/ExperienceView').then(m => ({ default: m.ExperienceView })));
const ProjectsView = lazy(() => import('./components/views/ProjectsView').then(m => ({ default: m.ProjectsView })));
const EducationView = lazy(() => import('./components/views/EducationView').then(m => ({ default: m.EducationView })));
const CertificationsView = lazy(() => import('./components/views/CertificationsView').then(m => ({ default: m.CertificationsView })));
const CoreSkillsView = lazy(() => import('./components/views/CoreSkillsView').then(m => ({ default: m.CoreSkillsView })));
const TechnicalSkillsView = lazy(() => import('./components/views/TechnicalSkillsView').then(m => ({ default: m.TechnicalSkillsView })));
const ContactView = lazy(() => import('./components/views/ContactView').then(m => ({ default: m.ContactView })));

const VALID_SECTIONS = [
  'profile',
  'internships',
  'experience',
  'projects',
  'education',
  'certifications',
  'core-skills',
  'technical-skills',
  'contact',
];

export type JourneyState =
  | 'EARTH_PHASE_A'      // Earth launchpad & solar system travel (Phase A)
  | 'PILOT_WELCOME'      // Planetary orbital holding staging at BADAL//001 exoplanet
  | 'LANDING'            // Phase B: Atmospheric entry & physical touchdown on Badal Tower
  | 'WORLD_ACTIVE'       // Post-landing: Main 3D world & 9 direct portfolio destinations
  | 'DESTINATION_ACTIVE';// Destination view with real verified content

function getInitialSection(): string | null {
  if (typeof window === 'undefined') return null;
  const rawHash = window.location.hash.replace('#', '').trim().toLowerCase();
  return VALID_SECTIONS.includes(rawHash) ? rawHash : null;
}

export function App() {
  const initialSection = getInitialSection();

  // Visitor pilot credentials
  const [visitorName, setVisitorName] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('badal_visitor_name') || '';
    }
    return '';
  });

  // Master journey state machine
  const [journeyState, setJourneyState] = useState<JourneyState>(() => {
    // If user opened with direct hash link (#projects), open destination directly
    if (initialSection) return 'DESTINATION_ACTIVE';
    return 'EARTH_PHASE_A';
  });

  // Phase A flight telemetry & stage from SolarSystemEntry
  const [entryStage, setEntryStage] = useState<'auth' | 'checklist' | 'countdown' | 'travel' | 'arrival'>('auth');
  const [phaseAProgress, setPhaseAProgress] = useState<number>(0.02);

  // Phase B landing progress (0 to 1.0 over ~10 seconds)
  const [landingProgress, setLandingProgress] = useState<number>(0);

  // Active section & exploration completion progress
  const [currentSection, setCurrentSection] = useState<string | null>(initialSection);
  const [completedMissions, setCompletedMissions] = useState<string[]>(() => {
    const base = initialSection ? [initialSection] : [];
    if (typeof window === 'undefined') return base;
    try {
      const saved = JSON.parse(localStorage.getItem('badal_completed_missions') || '[]');
      if (Array.isArray(saved)) {
        return Array.from(new Set([...saved, ...base]));
      }
    } catch {
      // ignore
    }
    return base;
  });
  const [resumeOpen, setResumeOpen] = useState<boolean>(false);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });

  const markMissionCompleted = useCallback((sectionId: string) => {
    setCompletedMissions((prev) => {
      if (prev.includes(sectionId)) return prev;
      const next = [...prev, sectionId];
      try {
        localStorage.setItem('badal_completed_missions', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  // Mouse move tracking for 3D parallax
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { clientX, clientY, currentTarget } = e;
    const rect = currentTarget.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((clientY - rect.top) / rect.height - 0.5) * 2;
    setMouseOffset({ x, y });
  };

  const prefersReducedMotion = typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  // Sync section with URL hash and browser back/forward navigation
  const updateSectionFromHash = useCallback(() => {
    const rawHash = window.location.hash.replace('#', '').trim().toLowerCase();
    if (VALID_SECTIONS.includes(rawHash)) {
      setCurrentSection(rawHash);
      setJourneyState('DESTINATION_ACTIVE');
    } else {
      setCurrentSection(null);
      setJourneyState((prev) => (prev === 'DESTINATION_ACTIVE' ? 'WORLD_ACTIVE' : prev));
    }
  }, []);

  useEffect(() => {
    window.addEventListener('hashchange', updateSectionFromHash);
    window.addEventListener('popstate', updateSectionFromHash);
    trackVisitorArrival(visitorName || undefined);
    return () => {
      window.removeEventListener('hashchange', updateSectionFromHash);
      window.removeEventListener('popstate', updateSectionFromHash);
    };
  }, [updateSectionFromHash, visitorName]);

  // Phase A completion -> transition to PILOT_WELCOME
  const handlePhaseAArrival = useCallback((name: string) => {
    setVisitorName(name);
    try {
      localStorage.setItem('badal_visitor_name', name);
    } catch {
      // ignore
    }
    setJourneyState('PILOT_WELCOME');
  }, []);

  // Primary CTA: ENTER CAREER WORLD -> trigger Phase B landing
  const handleEnterCareerWorld = useCallback(() => {
    soundEngine.playConfirm();
    setLandingProgress(0);
    setJourneyState('LANDING');
  }, []);

  // Phase B landing animation loop (10.0 seconds continuous touchdown)
  useEffect(() => {
    if (journeyState !== 'LANDING') return;

    const landingDurationMs = 10000;
    let startTime: number | null = null;
    let animId: number;

    const loop = (now: number) => {
      if (!startTime) startTime = now;
      const elapsed = now - startTime;
      const p = Math.min(1.0, elapsed / landingDurationMs);
      setLandingProgress(p);

      if (p >= 1.0) {
        setTimeout(() => {
          setJourneyState('WORLD_ACTIVE');
        }, 1100);
        return;
      }
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [journeyState]);

  // Skip Phase B landing directly
  const handleSkipLanding = useCallback(() => {
    setLandingProgress(1.0);
    soundEngine.playTouchdown();
    setJourneyState('WORLD_ACTIVE');
  }, []);

  // Direct section navigation to any of the 9 portfolio destinations
  const handleSelectSection = useCallback((sectionId: string) => {
    if (!VALID_SECTIONS.includes(sectionId)) return;
    soundEngine.playConfirm();
    setCurrentSection(sectionId);
    if (window.location.hash !== `#${sectionId}`) {
      window.location.hash = `#${sectionId}`;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setJourneyState('DESTINATION_ACTIVE');
    markMissionCompleted(sectionId);
  }, [markMissionCompleted]);

  // BACK TO WORLD: Close destination and return to the active 3D world hub
  const handleBackToMenu = useCallback(() => {
    setCurrentSection(null);
    setJourneyState('WORLD_ACTIVE');
    if (window.location.hash) {
      history.pushState(null, '', window.location.pathname);
    }
  }, []);

  // REPLAY LAUNCH: Reset full sequence to Earth launchpad
  const handleReplayLaunch = useCallback(() => {
    setCurrentSection(null);
    setPhaseAProgress(0.02);
    setLandingProgress(0);
    setEntryStage('auth');
    setJourneyState('EARTH_PHASE_A');
    if (window.location.hash) {
      history.pushState(null, '', window.location.pathname);
    }
  }, []);

  // Global ESC key handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (resumeOpen) {
          setResumeOpen(false);
        } else if (journeyState === 'LANDING') {
          handleSkipLanding();
        } else if (currentSection) {
          handleBackToMenu();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [resumeOpen, journeyState, currentSection, handleSkipLanding, handleBackToMenu]);

  // Determine 3D scene stage based on journeyState
  let sceneStage: CinematicFlightStage = 'world_active';
  let sceneFlightProgress = 1.0;

  if (journeyState === 'EARTH_PHASE_A') {
    sceneStage = entryStage === 'arrival' ? 'arrival' : entryStage as CinematicFlightStage;
    sceneFlightProgress = phaseAProgress;
  } else if (journeyState === 'PILOT_WELCOME') {
    sceneStage = 'arrival';
    sceneFlightProgress = 1.0;
  } else if (journeyState === 'LANDING') {
    sceneStage = 'landing';
    sceneFlightProgress = 1.0;
  } else if (journeyState === 'WORLD_ACTIVE' || journeyState === 'DESTINATION_ACTIVE') {
    sceneStage = 'world_active';
    sceneFlightProgress = 1.0;
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative min-h-screen bg-[#05070a] text-white selection:bg-emerald-400/30 selection:text-emerald-300 overflow-x-hidden font-sans"
    >
      {/* 1. PERSISTENT 3D UNIVERSE CANVAS (EARTH -> SOLAR SYSTEM -> ORBIT -> LANDING -> WORLD) */}
      <WebGLErrorBoundary
        fallback={
          <div className="absolute inset-0 bg-gradient-to-b from-[#020408] via-[#061322] to-[#020408] flex flex-col items-center justify-center font-mono text-emerald-400 gap-3 p-4 text-center z-0">
            <span className="text-xs tracking-widest text-slate-400">[3D ENGINE FALLBACK // DIRECT OS NAVIGATION ACTIVE]</span>
            {journeyState === 'EARTH_PHASE_A' && (
              <button
                onClick={() => handlePhaseAArrival(visitorName || 'SPACE EXPLORER')}
                className="px-4 py-2 rounded-lg border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 text-xs hover:bg-emerald-500/25 cursor-pointer"
              >
                CONTINUE WITHOUT 3D
              </button>
            )}
          </div>
        }
      >
        <CinematicSpaceflightScene
          stage={sceneStage}
          flightProgress={sceneFlightProgress}
          landingProgress={landingProgress}
          mouseOffset={mouseOffset}
          reducedMotion={prefersReducedMotion}
          activeSection={currentSection}
        />
      </WebGLErrorBoundary>

      {/* Atmospheric Video Overlay (dimmed during 3D spaceflight and world exploration) */}
      {journeyState === 'DESTINATION_ACTIVE' && (
        <CinematicBackground opacity={0.25} />
      )}

      {/* 2. PHASE A: PILOT AUTHORIZATION PROTOCOL, CHECKLIST, COUNTDOWN & SOLAR EXPLORATION */}
      {journeyState === 'EARTH_PHASE_A' && (
        <SolarSystemEntry
          onComplete={handlePhaseAArrival}
          onPhaseAArrival={handlePhaseAArrival}
          onProgressUpdate={(stage, progress) => {
            setEntryStage(stage);
            setPhaseAProgress(progress);
          }}
          hide3DCanvas={true}
        />
      )}

      {/* 3. TOP HUD CHROME (hidden during full-screen cinematic phases that render their own HUD) */}
      {(journeyState === 'PILOT_WELCOME' || journeyState === 'WORLD_ACTIVE' || journeyState === 'DESTINATION_ACTIVE') && (
        <HudHeader
          currentSection={currentSection}
          visitorName={visitorName || 'SPACE EXPLORER'}
          onBackToMenu={handleBackToMenu}
          onResumeClick={() => setResumeOpen(true)}
          onReplayLaunch={handleReplayLaunch}
        />
      )}

      {/* PHASE B: PLANETARY DESCENT & BADAL TOWER LANDING HUD */}
      {journeyState === 'LANDING' && (
        <RocketLandingHUD
          progress={landingProgress}
          visitorName={visitorName}
          onComplete={() => setJourneyState('WORLD_ACTIVE')}
          onSkip={handleSkipLanding}
        />
      )}

      {/* 4. MAIN INTERACTIVE AREA */}
      <main className="relative z-10 transition-opacity duration-300">
        {/* PILOT WELCOME PAGE: GameTitleScreen over BADAL//001 Planetary Arrival */}
        {journeyState === 'PILOT_WELCOME' && (
          <div className="animate-fade-in">
            <GameTitleScreen
              onSelectSection={handleSelectSection}
              onEnterCareerWorld={handleEnterCareerWorld}
              onResumeClick={() => setResumeOpen(true)}
              visitorName={visitorName}
              isActive={true}
            />
          </div>
        )}

        {/* WORLD ACTIVE: DIRECT NAVIGATION TO ALL 9 PORTFOLIO DESTINATIONS */}
        {journeyState === 'WORLD_ACTIVE' && !currentSection && (
          <div className="animate-fade-in">
            <WorldNavigationHub
              onSelectSection={handleSelectSection}
              onResumeClick={() => setResumeOpen(true)}
              visitorName={visitorName}
              completedMissions={completedMissions}
            />
          </div>
        )}

        {/* VERIFIED PROFESSIONAL DESTINATION VIEWS */}
        {currentSection && (
          <Suspense
            fallback={
              <div className="min-h-[70vh] flex flex-col items-center justify-center font-mono text-xs text-slate-400 gap-3 pt-20">
                <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
                <span className="tracking-widest uppercase text-slate-300">INITIALIZING // MODULE_VIEW</span>
              </div>
            }
          >
            <div className="animate-fade-in">
            {currentSection === 'profile' && (
              <ProfileView
                onNavigateToSection={handleSelectSection}
                onResumeClick={() => setResumeOpen(true)}
              />
            )}

            {currentSection === 'internships' && <InternshipsView />}

            {currentSection === 'experience' && <ExperienceView />}

            {currentSection === 'projects' && <ProjectsView />}

            {currentSection === 'education' && <EducationView />}

            {currentSection === 'certifications' && <CertificationsView />}

            {currentSection === 'core-skills' && <CoreSkillsView />}

            {currentSection === 'technical-skills' && <TechnicalSkillsView />}

            {currentSection === 'contact' && <ContactView onResumeClick={() => setResumeOpen(true)} />}
            </div>
          </Suspense>
        )}
      </main>

      {/* 5. BOTTOM HUD CHROME (hidden during full-screen cinematic phases) */}
      {(journeyState === 'PILOT_WELCOME' || journeyState === 'WORLD_ACTIVE' || journeyState === 'DESTINATION_ACTIVE') && (
        <HudFooter currentSection={currentSection} />
      )}

      {/* 6. DIGITAL RESUME DOWNLOAD MODAL */}
      <ResumeModal
        isOpen={resumeOpen}
        onClose={() => setResumeOpen(false)}
      />
    </div>
  );
}

export default App;
