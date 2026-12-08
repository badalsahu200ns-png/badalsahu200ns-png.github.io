import { useState } from 'react';
import { CheckCircle2, Code2, Layers3, Sparkles } from 'lucide-react';
import { skillsData } from '../../data/portfolioData';
import type { TechnicalSkillCategory } from '../../data/portfolioData';

export function TechnicalSkillsView() {
  const [activeCategoryId, setActiveCategoryId] = useState(skillsData.technicalCategories[0]?.id || '');
  const activeCategory: TechnicalSkillCategory | undefined = skillsData.technicalCategories.find((category) => category.id === activeCategoryId) || skillsData.technicalCategories[0];

  return (
    <div className="relative mx-auto min-h-screen max-w-7xl px-4 pb-20 pt-24 sm:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-cyan-200"><span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />08 // TECHNICAL SKILLS · TOOLS &amp; PLATFORMS</div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">TECHNICAL <span className="bg-gradient-to-r from-cyan-200 via-blue-300 to-emerald-200 bg-clip-text text-transparent">SKILLS</span></h2>
        </div>
        <span className="font-mono text-xs text-slate-400">{skillsData.technicalCategories.length} SKILL CATEGORIES</span>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:grid-cols-2 lg:grid-cols-4 sm:p-5">
        {skillsData.technicalCategories.map((category, index) => {
          const selected = category.id === activeCategoryId;
          return (
            <button key={category.id} type="button" aria-pressed={selected} onClick={() => setActiveCategoryId(category.id)} className={`group rounded-xl border p-4 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300 ${selected ? 'border-cyan-200/40 bg-cyan-300/[0.08] shadow-[0_8px_30px_rgba(34,211,238,.08)]' : 'border-white/[0.07] bg-slate-950/30 hover:border-white/20 hover:bg-white/[0.04]'}`}>
              <span className="mb-3 flex items-center justify-between"><span className="font-mono text-[10px] tracking-wider text-cyan-200/70">0{index + 1} / DOMAIN</span><Layers3 className={`h-4 w-4 ${selected ? 'text-cyan-200' : 'text-slate-600 group-hover:text-cyan-200'}`} /></span>
              <span className="block text-sm font-semibold text-white">{category.name}</span>
              <span className="mt-1 block text-xs text-slate-400">{category.skills.length} skills</span>
            </button>
          );
        })}
      </div>

      {activeCategory && <section aria-live="polite" className="rounded-2xl border border-cyan-200/15 bg-gradient-to-br from-[#0a1424] to-[#080b14] p-5 shadow-xl sm:p-8">
        <div className="mb-6 flex items-start gap-3 border-b border-white/[0.08] pb-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-300/20 bg-cyan-300/[0.08] text-cyan-200"><Code2 className="h-5 w-5" /></span>
          <div><p className="font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-200/70">Technical domain</p><h3 className="mt-1 text-xl font-bold text-white sm:text-2xl">{activeCategory.name}</h3><p className="mt-1 text-sm text-slate-400">Skills and tools listed in the portfolio.</p></div>
          <Sparkles className="ml-auto mt-1 h-4 w-4 text-emerald-200/70" />
        </div>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {activeCategory.skills.map((skill, index) => <li key={skill} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-black/20 px-4 py-3 text-sm text-slate-200"><span className="font-mono text-[10px] text-slate-500">{String(index + 1).padStart(2, '0')}</span><span className="flex-1">{skill}</span><CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300/80" /></li>)}
        </ul>
      </section>}
    </div>
  );
}

