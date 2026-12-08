import { useCallback, useEffect, useState, lazy, Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { ProfessionalHomepage } from './components/ProfessionalHomepage';
import { Footer } from './components/Footer';
import { ResumeModal } from './components/ResumeModal';
import { trackVisitorArrival } from './services/visitorNotification';

const ProfileView = lazy(() => import('./components/views/ProfileView').then((module) => ({ default: module.ProfileView })));
const InternshipsView = lazy(() => import('./components/views/InternshipsView').then((module) => ({ default: module.InternshipsView })));
const ExperienceView = lazy(() => import('./components/views/ExperienceView').then((module) => ({ default: module.ExperienceView })));
const ProjectsView = lazy(() => import('./components/views/ProjectsView').then((module) => ({ default: module.ProjectsView })));
const EducationView = lazy(() => import('./components/views/EducationView').then((module) => ({ default: module.EducationView })));
const CertificationsView = lazy(() => import('./components/views/CertificationsView').then((module) => ({ default: module.CertificationsView })));
const CoreSkillsView = lazy(() => import('./components/views/CoreSkillsView').then((module) => ({ default: module.CoreSkillsView })));
const TechnicalSkillsView = lazy(() => import('./components/views/TechnicalSkillsView').then((module) => ({ default: module.TechnicalSkillsView })));
const ContactView = lazy(() => import('./components/views/ContactView').then((module) => ({ default: module.ContactView })));

const VALID_SECTIONS = ['profile', 'internships', 'experience', 'projects', 'education', 'certifications', 'core-skills', 'technical-skills', 'contact'];

function SectionLoader() {
  return <div className="flex min-h-screen items-center justify-center gap-3 font-mono text-xs text-slate-400"><Loader2 className="h-5 w-5 animate-spin text-cyan-300" />Loading portfolio section…</div>;
}

export function App() {
  const [visitorName, setVisitorName] = useState(() => {
    try {
      return localStorage.getItem('badal_visitor_name') || '';
    } catch {
      return '';
    }
  });
  const [resumeOpen, setResumeOpen] = useState(false);

  const saveVisitorName = useCallback((name: string) => {
    const cleanName = name.trim().slice(0, 40);
    setVisitorName(cleanName);
    try {
      if (cleanName) localStorage.setItem('badal_visitor_name', cleanName);
      else localStorage.removeItem('badal_visitor_name');
    } catch {
      // Continue without persisting when storage is unavailable.
    }
  }, []);

  const navigateToSection = useCallback((sectionId: string) => {
    const targetId = sectionId === 'profile-details' ? 'profile-details' : sectionId;
    if (targetId !== 'profile-details' && !VALID_SECTIONS.includes(targetId)) return;

    const target = document.getElementById(targetId);
    if (!target) return;
    if (window.location.hash !== `#${targetId}`) history.pushState(null, '', `#${targetId}`);
    target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }, []);

  useEffect(() => {
    trackVisitorArrival(visitorName || undefined);
    const sectionId = window.location.hash.slice(1).toLowerCase();
    if (VALID_SECTIONS.includes(sectionId)) {
      window.requestAnimationFrame(() => document.getElementById(sectionId)?.scrollIntoView({ behavior: 'instant', block: 'start' }));
    }
    const restoreHashDestination = () => {
      const activeId = window.location.hash.slice(1).toLowerCase();
      if (VALID_SECTIONS.includes(activeId)) document.getElementById(activeId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else if (!activeId) window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', restoreHashDestination);
    return () => window.removeEventListener('popstate', restoreHashDestination);
  }, [visitorName]);

  return (
    <div id="top" className="relative min-h-screen overflow-x-clip bg-[#050914] text-white selection:bg-cyan-300/30 selection:text-cyan-50">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(22,72,133,.18),transparent_58%),linear-gradient(180deg,#050914_0%,#070b15_50%,#050914_100%)]" />
        <div className="portfolio-grid absolute inset-0 opacity-[0.16]" />
      </div>

      <ProfessionalHomepage visitorName={visitorName} onSaveVisitorName={saveVisitorName} onResumeClick={() => setResumeOpen(true)} onNavigate={navigateToSection} />

      <main className="relative z-10">
        <section id="profile-details" aria-label="Profile details" className="scroll-mt-20"><Suspense fallback={<SectionLoader />}><ProfileView onNavigateToSection={navigateToSection} onResumeClick={() => setResumeOpen(true)} /></Suspense></section>
        <section id="internships" aria-label="Current internships" className="scroll-mt-20"><Suspense fallback={<SectionLoader />}><InternshipsView /></Suspense></section>
        <section id="experience" aria-label="Professional experience" className="scroll-mt-20"><Suspense fallback={<SectionLoader />}><ExperienceView /></Suspense></section>
        <section id="projects" aria-label="Featured projects" className="scroll-mt-20"><Suspense fallback={<SectionLoader />}><ProjectsView /></Suspense></section>
        <section id="education" aria-label="Education" className="scroll-mt-20"><Suspense fallback={<SectionLoader />}><EducationView /></Suspense></section>
        <section id="certifications" aria-label="Certifications" className="scroll-mt-20"><Suspense fallback={<SectionLoader />}><CertificationsView /></Suspense></section>
        <section id="core-skills" aria-label="Core skills and expertise" className="scroll-mt-20"><Suspense fallback={<SectionLoader />}><CoreSkillsView /></Suspense></section>
        <section id="technical-skills" aria-label="Technical skills" className="scroll-mt-20"><Suspense fallback={<SectionLoader />}><TechnicalSkillsView /></Suspense></section>
        <section id="contact" aria-label="Contact and collaboration" className="scroll-mt-20"><Suspense fallback={<SectionLoader />}><ContactView onResumeClick={() => setResumeOpen(true)} /></Suspense></section>
      </main>

      <Footer />
      <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}

export default App;

