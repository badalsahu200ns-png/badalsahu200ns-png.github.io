import { useState } from 'react';
import { experienceData } from '../../data/portfolioData';
import { Building2, Calendar, MapPin, Sparkles, TrendingUp, CheckCircle2, ChevronRight, Briefcase } from 'lucide-react';
import { WorldDestinationStage3D } from '../3d/WorldDestinationStage3D';

export function ExperienceView() {
  const [selectedId, setSelectedId] = useState<string>(experienceData.experiences[0]?.id || '');

  const activeExp = experienceData.experiences.find((e) => e.id === selectedId) || experienceData.experiences[0];

  return (
    <div className="relative min-h-screen pt-24 pb-24 px-4 sm:px-8 max-w-7xl mx-auto z-10">
      {/* Header HUD */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 pb-6 border-b border-white/[0.08]">
        <div>
          <div className="inline-flex items-center gap-2 text-emerald-400 font-mono text-xs tracking-widest uppercase mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            03 // EXPERIENCE WORLD &bull; 5+ YEARS COMMERCIAL TRAJECTORY
          </div>
          <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-white tracking-tight">
            PROFESSIONAL <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-lime-400 to-amber-300">EXPERIENCE</span>
          </h2>
        </div>
        <div className="mt-4 sm:mt-0 font-mono text-xs text-slate-400">
          MAGICBRICKS &bull; REDBUS &bull; RELIANCE PPM &bull; ICICI PRUDENTIAL
        </div>
      </div>

      <WorldDestinationStage3D
        kind="experience"
        title="INTERACTIVE CAREER TIMELINE"
        subtitle="5+ years across PropTech, Travel-Tech, Enterprise Distribution, and BFSI — delivering 30% growth, 130% KPI achievement, 20+ team mentorship, and 91% renewal improvement."
      />

      {/* Verified Impact Metrics Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-10">
        {experienceData.impactMetrics.map((stat) => (
          <div
            key={stat.id}
            className="p-4 rounded-xl border border-white/10 bg-[#080c14]/90 backdrop-blur-md flex flex-col justify-between"
          >
            <div className="font-display text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-amber-300 mb-1">
              {stat.value}
            </div>
            <div>
              <div className="font-mono text-xs font-bold text-white tracking-wider">
                {stat.label}
              </div>
              <div className="font-mono text-[10px] text-slate-400">
                {stat.sublabel}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid: Vertical Timeline Left, Inspection Detail Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column */}
        <div className="lg:col-span-5 relative space-y-4">
          {/* Authentic Standing & Career Evolution Visuals */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-2.5 rounded-xl border border-white/10 bg-[#080c14]/90 overflow-hidden group">
              <div className="relative h-36 rounded-lg overflow-hidden border border-white/10 bg-black/50">
                <img
                  src="/media/profile/badal-standing.png"
                  alt="Badal Kumar Sahu Career Presence"
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <span className="absolute bottom-1.5 left-2 font-mono text-[9px] text-emerald-300">
                  EXECUTIVE PRESENCE
                </span>
              </div>
            </div>

            <div className="p-2.5 rounded-xl border border-white/10 bg-[#080c14]/90 overflow-hidden group">
              <div className="relative h-36 rounded-lg overflow-hidden border border-white/10 bg-black/50">
                <img
                  src="/media/journey/career-time-machine.png"
                  alt="Career Time Machine Evolution"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/media/journey/exp.png';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <span className="absolute bottom-1.5 left-2 font-mono text-[9px] text-amber-300">
                  CAREER TIME MACHINE
                </span>
              </div>
            </div>
          </div>

          <div className="relative pt-2">
            <div className="absolute left-4 sm:left-6 top-6 bottom-6 w-[2px] bg-gradient-to-b from-emerald-400 via-amber-400 to-cyan-400/30" />

            <div className="space-y-4 pl-10 sm:pl-14">
              {experienceData.experiences.map((exp, idx) => {
                const isSelected = exp.id === activeExp?.id;

                return (
                  <div
                    key={exp.id}
                    onClick={() => setSelectedId(exp.id)}
                    className={`group relative p-5 rounded-xl border transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'border-emerald-400 bg-[#0a0f18] shadow-[0_0_25px_rgba(16,185,129,0.14)]'
                        : 'border-white/10 bg-[#080c14]/85 hover:border-white/20 hover:bg-[#0a0e1a]'
                    }`}
                  >
                    <div
                      className={`absolute -left-10 sm:-left-14 top-5 w-6 h-6 rounded-full flex items-center justify-center font-mono text-[10px] font-bold border transition-all ${
                        isSelected
                          ? 'border-emerald-400 bg-emerald-400 text-black shadow-[0_0_12px_rgba(16,185,129,0.8)] scale-110'
                          : 'border-white/20 bg-[#070b13] text-slate-400 group-hover:border-slate-300'
                      }`}
                    >
                      0{idx + 1}
                    </div>

                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-mono text-xs text-emerald-400 font-semibold">
                        {exp.domain}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {exp.period}
                      </span>
                    </div>

                    <h3 className="text-lg font-display font-bold text-white group-hover:text-emerald-300 transition-colors">
                      {exp.role}
                    </h3>

                    <div className="flex items-center gap-2 text-xs font-mono text-slate-300 mt-1">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-semibold text-white">{exp.company}</span>
                      <span className="text-slate-600">&bull;</span>
                      <span className="text-slate-400">{exp.location}</span>
                    </div>

                    {exp.highlightMetric && (
                      <div className="mt-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-mono text-amber-300 bg-amber-500/10 border border-amber-500/20">
                        <Sparkles className="w-3 h-3 text-amber-400" />
                        <span>{exp.highlightMetric}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column */}
        {activeExp && (
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#080c14]/95 backdrop-blur-md relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="pb-6 border-b border-white/[0.08] mb-6">
              <div className="flex items-center justify-between gap-3 mb-2">
                <span className="font-mono text-[11px] text-emerald-400 tracking-wider uppercase">
                  ENTERPRISE RECORD // {activeExp.domain}
                </span>
                <span className="flex items-center gap-1.5 font-mono text-xs text-slate-400 px-3 py-1 rounded bg-white/[0.03] border border-white/[0.08]">
                  <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                  {activeExp.period}
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-display font-bold text-white mb-2">
                {activeExp.role}
              </h3>

              <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-slate-300">
                <span className="flex items-center gap-1.5 text-emerald-300 font-semibold">
                  <Building2 className="w-4 h-4 text-emerald-400" />
                  {activeExp.company}
                </span>
                <span className="text-slate-600">&bull;</span>
                <span className="flex items-center gap-1.5 text-slate-400">
                  <MapPin className="w-3.5 h-3.5" />
                  {activeExp.location}
                </span>
              </div>
            </div>

            <div className="mb-6 p-5 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.05] relative">
              <div className="flex items-center gap-2 font-mono text-xs text-emerald-400 font-bold mb-2">
                <TrendingUp className="w-4 h-4" />
                <span>BUSINESS IMPACT &amp; COMMERCIAL METRICS</span>
              </div>
              <p className="font-mono text-sm text-emerald-100 leading-relaxed">
                {activeExp.businessImpact}
              </p>
            </div>

            <div className="mb-6">
              <span className="font-mono text-xs text-slate-400 uppercase tracking-wider block mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                KEY RESPONSIBILITIES &amp; EXECUTION
              </span>
              <ul className="space-y-2.5">
                {activeExp.responsibilities.map((resp, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed font-sans">
                    <ChevronRight className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{resp}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-white/[0.08]">
              <span className="font-mono text-xs text-slate-400 uppercase tracking-wider block mb-3 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-amber-400" />
                SKILLS &amp; DOMAIN SPECIALIZATION
              </span>
              <div className="flex flex-wrap gap-2">
                {activeExp.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-lg text-xs font-mono border border-white/10 bg-white/[0.03] text-slate-200 hover:border-emerald-400/40 transition-colors"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
export default ExperienceView;
