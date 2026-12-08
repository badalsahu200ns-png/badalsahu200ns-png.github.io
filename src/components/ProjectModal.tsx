import { useEffect } from 'react';
import { X, ExternalLink, Layers, Sparkles, CheckCircle2, ArrowLeft, Cpu, Target, Lightbulb, UserCheck } from 'lucide-react';
import type { MergedProject } from '../data/portfolioData';
import type { Project as LegacyProject } from '../data/projects';
import { GithubIcon } from './icons/GithubIcon';
import { ProjectDomainVisual } from './projects/ProjectDomainVisual';

interface ProjectModalProps {
  project: MergedProject | LegacyProject | null;
  onClose: () => void;
}

function isMergedProject(p: MergedProject | LegacyProject): p is MergedProject {
  return 'problemStatement' in p;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [project, onClose]);

  if (!project) return null;

  const merged: MergedProject = isMergedProject(project)
    ? project
    : {
        id: project.id,
        title: project.title,
        category: project.category,
        description: project.description,
        problemStatement: project.description,
        solution: project.description,
        contribution: 'Full implementation and architecture.',
        architecture: project.technologies.join(' → '),
        keyFeatures: project.technologies,
        technologies: project.technologies,
        demoUrl: project.liveUrl || null,
        githubUrl: project.githubUrl || null,
        image: null,
        video: null,
        caseStudyUrl: null,
        metrics: project.metrics,
        domainTheme: 'analytics',
        stars: 0,
        forks: 0,
        featured: true,
        priority: 1,
        source: 'curated',
      };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-xl overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${merged.title} Case Study`}
    >
      <div
        className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-[#070b12] border border-emerald-500/30 rounded-3xl p-5 sm:p-8 shadow-[0_30px_90px_rgba(0,0,0,0.95)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 mb-5 pb-4 border-b border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/15 bg-white/[0.04] hover:border-emerald-400/50 text-slate-300 hover:text-white font-mono text-xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-emerald-400" />
            <span>RETURN TO PROJECT UNIVERSE</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl border border-white/10 hover:border-white/30 text-slate-400 hover:text-white bg-white/[0.03] transition-colors cursor-pointer"
            aria-label="Close case study"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Badges & Title */}
        <div className="flex flex-wrap items-center gap-2 mb-2 font-mono text-xs">
          <span className="px-2.5 py-0.5 rounded border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 font-semibold">
            {merged.category}
          </span>
          <span className="text-slate-600">//</span>
          <span className="text-amber-300 uppercase">CASE STUDY</span>
        </div>

        <h3 className="text-2xl sm:text-3xl font-display font-extrabold text-white mb-4">
          {merged.title}
        </h3>

        {/* Domain Visual / Screenshot */}
        <div className="mb-6">
          <ProjectDomainVisual project={merged} />
        </div>

        {/* Overview */}
        <p className="text-sm sm:text-base text-slate-200 leading-relaxed mb-6 font-sans">
          {merged.description}
        </p>

        {/* Problem Statement, Solution & Contribution Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="p-4 rounded-2xl border border-white/10 bg-white/[0.02]">
            <div className="flex items-center gap-2 font-mono text-xs text-amber-400 font-bold mb-2">
              <Target className="w-4 h-4" />
              <span>PROBLEM STATEMENT</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {merged.problemStatement}
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-white/10 bg-white/[0.02]">
            <div className="flex items-center gap-2 font-mono text-xs text-emerald-400 font-bold mb-2">
              <Lightbulb className="w-4 h-4" />
              <span>SOLUTION</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {merged.solution}
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-white/10 bg-white/[0.02] mb-6">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-400 font-bold mb-2">
            <UserCheck className="w-4 h-4" />
            <span>MY CONTRIBUTION</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {merged.contribution}
          </p>
        </div>

        {/* Architecture */}
        <div className="p-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.04] mb-6">
          <div className="flex items-center gap-2 font-mono text-xs text-emerald-400 font-bold mb-1.5">
            <Cpu className="w-4 h-4" />
            <span>ARCHITECTURE</span>
          </div>
          <p className="font-mono text-xs sm:text-sm text-slate-200 leading-relaxed">
            {merged.architecture}
          </p>
        </div>

        {/* Key Features */}
        {merged.keyFeatures.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center gap-2 font-mono text-xs text-slate-400 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>KEY FEATURES</span>
            </div>
            <ul className="space-y-2">
              {merged.keyFeatures.map((feat, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Verified Outcome */}
        <div className="mb-6 flex items-center gap-3 p-3.5 rounded-xl border border-amber-500/25 bg-amber-500/[0.05]">
          <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
          <div className="text-xs sm:text-sm text-slate-200 font-mono">
            <span className="text-amber-300 font-semibold">Verified Outcome: </span>
            {merged.metrics}
          </div>
        </div>

        {/* Tech Stack */}
        <div className="mb-8">
          <div className="flex items-center gap-2 font-mono text-xs text-slate-400 mb-3">
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            <span>TECHNOLOGY STACK</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {merged.technologies.map((t) => (
              <span
                key={t}
                className="px-3 py-1 rounded-lg text-xs font-mono text-slate-200 border border-white/10 bg-white/[0.04]"
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Action Links */}
        <div className="flex flex-wrap items-center gap-3 pt-5 border-t border-white/10">
          {merged.demoUrl && (
            <a
              href={merged.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-bold tracking-wider transition-all duration-300 shadow-[0_0_20px_rgba(16,185,129,0.3)]"
            >
              <span>OPEN VERIFIED DEMO</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          )}

          {merged.githubUrl && (
            <a
              href={merged.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/20 hover:border-emerald-400/60 bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 hover:text-white font-mono text-xs tracking-wider transition-all duration-300"
            >
              <GithubIcon className="w-4 h-4" />
              <span>GITHUB REPOSITORY</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
export default ProjectModal;
