import { useState, useMemo } from 'react';
import { getMergedProjects, GITHUB_REPOSITORIES_URL } from '../../data/portfolioData';
import type { MergedProject } from '../../data/portfolioData';
import { ExternalLink, Star, GitFork, Maximize2, Filter, Search, X } from 'lucide-react';
import { GithubIcon } from '../icons/GithubIcon';
import { ProjectModal } from '../ProjectModal';
import { WorldDestinationStage3D } from '../3d/WorldDestinationStage3D';
import { ProjectDomainVisual } from '../projects/ProjectDomainVisual';

export function ProjectsView() {
  const [activeFilter, setActiveFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProject, setSelectedProject] = useState<MergedProject | null>(null);

  const mergedProjects = useMemo(() => getMergedProjects(), []);

  const filters = ['ALL', 'AI & AGENTS', 'DATA ANALYTICS', 'CLOUD & BI', 'PRODUCT & DESIGN'];

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mergedProjects.filter((p) => {
      let matchesCat = true;
      const cat = p.category.toLowerCase();
      if (activeFilter === 'AI & AGENTS') {
        matchesCat =
          cat.includes('ai') ||
          cat.includes('agent') ||
          cat.includes('rag') ||
          cat.includes('robotics') ||
          cat.includes('edtech');
      } else if (activeFilter === 'DATA ANALYTICS') {
        matchesCat = cat.includes('data') || cat.includes('analytics') || cat.includes('eda');
      } else if (activeFilter === 'CLOUD & BI') {
        matchesCat = cat.includes('cloud') || cat.includes('bi') || cat.includes('climate');
      } else if (activeFilter === 'PRODUCT & DESIGN') {
        matchesCat = cat.includes('design') || cat.includes('proptech') || cat.includes('developer');
      }

      if (!matchesCat) return false;
      if (!q) return true;

      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [mergedProjects, activeFilter, searchQuery]);

  return (
    <div className="relative min-h-screen pt-24 pb-24 px-4 sm:px-8 max-w-7xl mx-auto z-10">
      {/* Header HUD */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 pb-6 border-b border-white/[0.08] gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-emerald-400 font-mono text-xs tracking-widest uppercase mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            04 // PROJECT UNIVERSE &bull; EQUAL IMPORTANCE EXHIBITION
          </div>
          <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-white tracking-tight">
            PROJECT{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-lime-400 to-amber-300">
              UNIVERSE
            </span>
          </h2>
        </div>

        {/* Permanent GitHub Repositories Link */}
        <a
          href={GITHUB_REPOSITORIES_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl border border-emerald-400/50 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 font-mono text-xs font-bold tracking-wider uppercase transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] shrink-0"
        >
          <GithubIcon className="w-4 h-4 text-emerald-400" />
          <span>EXPLORE ALL MY GITHUB REPOSITORIES</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* 3D World Stage */}
      <WorldDestinationStage3D
        kind="projects"
        title="EVERY PUBLIC REPOSITORY & DEPLOYED SYSTEM"
        subtitle={`Featuring all ${mergedProjects.length} portfolio projects & synced GitHub repositories with equal prominence, verified links, and interactive case studies.`}
      />

      {/* Search + Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects, technologies, domains..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-white/10 bg-[#080c16]/90 text-sm text-white placeholder:text-slate-500 font-mono focus:outline-none focus:border-emerald-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="hidden sm:flex items-center gap-1 font-mono text-xs text-slate-500 mr-1">
            <Filter className="w-3 h-3" />
            DOMAIN:
          </span>
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono tracking-wider transition-all border cursor-pointer ${
                activeFilter === filter
                  ? 'border-emerald-400 bg-emerald-500/15 text-emerald-300 font-bold shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                  : 'border-white/10 bg-white/[0.02] text-slate-400 hover:text-slate-200 hover:border-white/20'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Asymmetric Editorial Gallery — All Projects Equal Visual Weight */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        {filtered.map((proj, index) => (
          <article
            key={proj.id}
            className={`group relative rounded-2xl border border-white/10 bg-[#080c14]/92 hover:border-emerald-500/45 transition-all duration-300 flex flex-col justify-between overflow-hidden hover:shadow-[0_0_35px_rgba(16,185,129,0.1)] ${
              index % 2 === 1 ? 'md:translate-y-2' : ''
            }`}
          >
            <div className="p-5 sm:p-7 flex-1 flex flex-col">
              {/* Top Meta */}
              <div className="flex items-center justify-between gap-2 mb-3 font-mono text-xs">
                <span className="px-2.5 py-0.5 rounded text-[10px] font-bold border border-emerald-500/40 bg-emerald-500/10 text-emerald-300">
                  {proj.category}
                </span>
                <div className="flex items-center gap-2.5 text-slate-400 text-[11px]">
                  <span className="text-slate-500">#{String(index + 1).padStart(2, '0')}</span>
                  {proj.stars > 0 && (
                    <span className="flex items-center gap-1 text-amber-300">
                      <Star className="w-3 h-3 fill-amber-300" />
                      {proj.stars}
                    </span>
                  )}
                  {proj.forks > 0 && (
                    <span className="flex items-center gap-1">
                      <GitFork className="w-3 h-3" />
                      {proj.forks}
                    </span>
                  )}
                </div>
              </div>

              {/* Project-Specific Visual Preview */}
              <div
                className="mb-4 cursor-pointer"
                onClick={() => setSelectedProject(proj)}
              >
                <ProjectDomainVisual project={proj} compact />
              </div>

              {/* Title */}
              <h3
                onClick={() => setSelectedProject(proj)}
                className="text-xl sm:text-2xl font-display font-bold text-white group-hover:text-emerald-300 transition-colors mb-2 cursor-pointer"
              >
                {proj.title}
              </h3>

              {/* Problem & Solution Condensed */}
              <p className="text-sm text-slate-300 leading-relaxed mb-4 font-sans">
                {proj.description}
              </p>

              {/* Verified Outcomes */}
              <div className="mt-auto mb-4 p-2.5 rounded-lg border border-white/[0.06] bg-black/40 font-mono text-[11px] text-amber-300/90">
                OUTCOME: <span className="text-slate-300">{proj.metrics}</span>
              </div>

              {/* Tech Stack */}
              <div className="flex flex-wrap gap-1.5">
                {proj.technologies.map((t) => (
                  <span
                    key={t}
                    className="px-2.5 py-1 rounded text-[11px] font-mono text-slate-300 bg-white/[0.03] border border-white/[0.08]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="px-5 sm:px-7 py-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-black/30">
              <div className="flex items-center gap-2">
                {proj.demoUrl && (
                  <a
                    href={proj.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-bold tracking-wider transition-all"
                  >
                    <span>LIVE DEMO</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}

                {proj.githubUrl && (
                  <a
                    href={proj.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/15 hover:border-emerald-400/50 bg-white/[0.03] text-slate-200 hover:text-white font-mono text-xs transition-colors"
                    title="View Source on GitHub"
                  >
                    <GithubIcon className="w-3.5 h-3.5" />
                    <span>GITHUB</span>
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedProject(proj)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-xs font-mono text-emerald-300 font-semibold transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>CASE STUDY</span>
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Bottom Permanent GitHub CTA */}
      <div className="mt-12 p-6 rounded-2xl border border-emerald-500/25 bg-[#080d14]/90 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="font-mono text-xs text-emerald-400 uppercase tracking-widest mb-1">
            COMPLETE OPEN-SOURCE ARCHIVE
          </div>
          <p className="text-sm text-slate-300 font-sans">
            Inspect source code, commit history, and newly published repositories directly on GitHub.
          </p>
        </div>
        <a
          href={GITHUB_REPOSITORIES_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-black tracking-wider uppercase transition-all shrink-0"
        >
          <GithubIcon className="w-4 h-4" />
          <span>EXPLORE ALL MY GITHUB REPOSITORIES</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Project Case Study Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
export default ProjectsView;
