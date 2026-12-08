import type { MergedProject } from '../../data/portfolioData';

interface ProjectDomainVisualProps {
  project: MergedProject;
  compact?: boolean;
}

const THEME_PALETTES: Record<string, { bg: string; primary: string; secondary: string; badge: string }> = {
  horology: { bg: 'from-[#0c1017] via-[#131922] to-[#080b10]', primary: '#f59e0b', secondary: '#cbd5e1', badge: 'HOROLOGY OLED SYSTEM' },
  proptech: { bg: 'from-[#061816] via-[#0a231e] to-[#050a0d]', primary: '#10b981', secondary: '#34d399', badge: 'VOICE PROPTECH ENGINE' },
  climate: { bg: 'from-[#06151c] via-[#0a222b] to-[#05090e]', primary: '#22d3ee', secondary: '#10b981', badge: 'URBAN AQI TELEMETRY' },
  fintech: { bg: 'from-[#11121c] via-[#17192b] to-[#070910]', primary: '#f59e0b', secondary: '#38bdf8', badge: '12-AGENT GRANT GRAPH' },
  commerce: { bg: 'from-[#061714] via-[#0b241d] to-[#05090c]', primary: '#34d399', secondary: '#f59e0b', badge: 'AGENTIC PLANNER UI' },
  healthcare: { bg: 'from-[#071622] via-[#0c2130] to-[#05090e]', primary: '#38bdf8', secondary: '#10b981', badge: 'CLINICAL COHORT EDA' },
  devtools: { bg: 'from-[#09121a] via-[#101c28] to-[#06090f]', primary: '#76ff03', secondary: '#cbd5e1', badge: 'CODEBASE X-RAY GRAPH' },
  robotics: { bg: 'from-[#170e14] via-[#1e1320] to-[#07090f]', primary: '#f59e0b', secondary: '#38bdf8', badge: 'BIMANUAL VLA KINEMATICS' },
  cognition: { bg: 'from-[#09151a] via-[#0d1f26] to-[#06090e]', primary: '#10b981', secondary: '#a855f7', badge: 'SEMANTIC RAG MEMORY' },
  edtech: { bg: 'from-[#0a131f] via-[#111e2f] to-[#06090e]', primary: '#34d399', secondary: '#38bdf8', badge: 'ADAPTIVE DAG ENGINE' },
  agriculture: { bg: 'from-[#0a180d] via-[#112614] to-[#060a07]', primary: '#76ff03', secondary: '#f59e0b', badge: 'SEASONAL YIELD ANALYTICS' },
  culinary: { bg: 'from-[#181108] via-[#23190b] to-[#08090c]', primary: '#f59e0b', secondary: '#34d399', badge: 'CONSTRAINT RECIPE AI' },
  analytics: { bg: 'from-[#0a111a] via-[#111c29] to-[#06090d]', primary: '#cbd5e1', secondary: '#10b981', badge: 'SQL · BI · PYTHON SUITE' },
  cloud: { bg: 'from-[#08131d] via-[#0e1f2f] to-[#05090d]', primary: '#38bdf8', secondary: '#10b981', badge: 'BIGQUERY NL-TO-SQL' },
  agents: { bg: 'from-[#14100b] via-[#1f1810] to-[#07090c]', primary: '#f59e0b', secondary: '#10b981', badge: 'CONVERSATIONAL AGENT' },
  telemetry: { bg: 'from-[#071513] via-[#0c221d] to-[#05090d]', primary: '#10b981', secondary: '#38bdf8', badge: 'OPERATIONS MONITOR' },
};

/**
 * Renders either the project's authentic repository image (if supplied) OR a crisp,
 * honest domain-specific architectural visualization — never a fabricated app screenshot.
 */
export function ProjectDomainVisual({ project, compact = false }: ProjectDomainVisualProps) {
  const palette = THEME_PALETTES[project.domainTheme] || THEME_PALETTES.analytics;

  if (project.image) {
    return (
      <div className={`relative w-full ${compact ? 'h-44' : 'h-56 sm:h-64'} rounded-xl overflow-hidden border border-white/10 bg-[#05070a]`}>
        <img
          src={project.image}
          alt={project.title}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#05070a] via-transparent to-transparent opacity-80" />
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between font-mono text-[10px]">
          <span className="px-2 py-0.5 rounded bg-black/70 border border-white/15 text-emerald-300">
            {palette.badge}
          </span>
          <span className="text-slate-300 bg-black/70 px-2 py-0.5 rounded border border-white/10">
            PROJECT ARTWORK
          </span>
        </div>
      </div>
    );
  }

  const renderDomainDiagram = () => {
    switch (project.domainTheme) {
      case 'horology':
        return (
          <svg viewBox="0 0 260 120" className="w-full h-full">
            <circle cx="130" cy="60" r="46" fill="none" stroke={palette.primary} strokeWidth="2" strokeDasharray="4 4" />
            <circle cx="130" cy="60" r="36" fill="rgba(245,158,11,0.08)" stroke={palette.secondary} strokeWidth="1.5" />
            <line x1="130" y1="60" x2="130" y2="34" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="130" y1="60" x2="152" y2="68" stroke={palette.primary} strokeWidth="2" strokeLinecap="round" />
            <circle cx="130" cy="60" r="3.5" fill={palette.primary} />
            <text x="20" y="28" fill="#94a3b8" fontSize="8" fontFamily="monospace">HR: BPM TELEMETRY</text>
            <text x="182" y="102" fill={palette.primary} fontSize="8" fontFamily="monospace">OLED 466PX</text>
          </svg>
        );
      case 'robotics':
        return (
          <svg viewBox="0 0 260 120" className="w-full h-full">
            <path d="M55 95 L82 55 L112 42" fill="none" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M205 95 L178 55 L148 42" fill="none" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="82" cy="55" r="4.5" fill="#ffffff" />
            <circle cx="178" cy="55" r="4.5" fill="#ffffff" />
            <ellipse cx="130" cy="86" rx="46" ry="12" fill="none" stroke={palette.primary} strokeWidth="1.5" strokeDasharray="3 3" />
            <text x="16" y="22" fill="#cbd5e1" fontSize="8" fontFamily="monospace">SO-101 LEFT + RIGHT</text>
            <text x="155" y="22" fill={palette.primary} fontSize="8" fontFamily="monospace">OPENVINO + MUJOCO</text>
          </svg>
        );
      case 'healthcare':
      case 'agriculture':
      case 'analytics':
        return (
          <svg viewBox="0 0 260 120" className="w-full h-full">
            <line x1="28" y1="96" x2="235" y2="96" stroke="#334155" strokeWidth="1.5" />
            <rect x="44" y="64" width="18" height="32" rx="2" fill={palette.primary} fillOpacity="0.6" />
            <rect x="74" y="42" width="18" height="54" rx="2" fill={palette.secondary} fillOpacity="0.7" />
            <rect x="104" y="52" width="18" height="44" rx="2" fill={palette.primary} fillOpacity="0.55" />
            <rect x="134" y="28" width="18" height="68" rx="2" fill={palette.secondary} fillOpacity="0.85" />
            <rect x="164" y="46" width="18" height="50" rx="2" fill={palette.primary} fillOpacity="0.65" />
            <rect x="194" y="34" width="18" height="62" rx="2" fill={palette.secondary} fillOpacity="0.75" />
            <polyline points="53,58 83,36 113,46 143,22 173,40 203,28" fill="none" stroke="#ffffff" strokeWidth="1.8" />
          </svg>
        );
      default:
        return (
          <svg viewBox="0 0 260 120" className="w-full h-full">
            <rect x="20" y="42" width="54" height="36" rx="6" fill="rgba(255,255,255,0.04)" stroke={palette.primary} strokeWidth="1.3" />
            <rect x="103" y="24" width="54" height="32" rx="6" fill="rgba(255,255,255,0.05)" stroke={palette.secondary} strokeWidth="1.3" />
            <rect x="103" y="68" width="54" height="32" rx="6" fill="rgba(255,255,255,0.05)" stroke={palette.primary} strokeWidth="1.3" />
            <rect x="186" y="42" width="54" height="36" rx="6" fill="rgba(255,255,255,0.06)" stroke="#ffffff" strokeWidth="1.3" />
            <line x1="74" y1="60" x2="103" y2="40" stroke={palette.primary} strokeWidth="1.4" />
            <line x1="74" y1="60" x2="103" y2="84" stroke={palette.secondary} strokeWidth="1.4" />
            <line x1="157" y1="40" x2="186" y2="60" stroke={palette.secondary} strokeWidth="1.4" />
            <line x1="157" y1="84" x2="186" y2="60" stroke={palette.primary} strokeWidth="1.4" />
            <text x="47" y="63" textAnchor="middle" fill="#e2e8f0" fontSize="7" fontFamily="monospace">INPUT</text>
            <text x="130" y="43" textAnchor="middle" fill={palette.secondary} fontSize="7" fontFamily="monospace">ENGINE</text>
            <text x="130" y="87" textAnchor="middle" fill={palette.primary} fontSize="7" fontFamily="monospace">MODEL</text>
            <text x="213" y="63" textAnchor="middle" fill="#ffffff" fontSize="7" fontFamily="monospace">OUTPUT</text>
          </svg>
        );
    }
  };

  return (
    <div className={`relative w-full ${compact ? 'h-44' : 'h-56 sm:h-64'} rounded-xl overflow-hidden border border-white/10 bg-gradient-to-br ${palette.bg} p-4 flex flex-col justify-between`}>
      <div className="flex items-center justify-between font-mono text-[10px]">
        <span className="px-2 py-0.5 rounded bg-black/50 border border-white/15 font-bold" style={{ color: palette.primary }}>
          {palette.badge}
        </span>
        <span className="text-slate-400">ARCHITECTURE VIEW</span>
      </div>

      <div className="flex-1 my-1 flex items-center justify-center">
        {renderDomainDiagram()}
      </div>

      <div className="flex items-center justify-between font-mono text-[10px] text-slate-400 pt-2 border-t border-white/[0.06]">
        <span className="truncate max-w-[72%]">{project.technologies.slice(0, 3).join(' · ')}</span>
        <span style={{ color: palette.secondary }}>VERIFIED REPO</span>
      </div>
    </div>
  );
}

export default ProjectDomainVisual;
