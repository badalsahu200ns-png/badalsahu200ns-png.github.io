export interface PortfolioDestination {
  id: string;
  tab: string;
  label: string;
  shortTag: string;
  sectionTitle: string;
  tagline: string;
  accentColor: string;
}

export const PORTFOLIO_DESTINATIONS: PortfolioDestination[] = [
  {
    id: 'profile',
    tab: '01',
    label: 'PROFILE',
    shortTag: 'EXECUTIVE IDENTITY',
    sectionTitle: 'PROFILE // BADAL KUMAR SAHU',
    tagline: 'Executive summary, commercial acumen, portrait, motion reel & 4 core pillars.',
    accentColor: '#10b981',
  },
  {
    id: 'internships',
    tab: '02',
    label: 'CURRENT INTERNSHIPS',
    shortTag: 'CLOUD & AI PROGRAMS',
    sectionTitle: 'CURRENT INTERNSHIPS // APPLIED TRAINING',
    tagline: 'AWS Cloud Computing, Edunet Foundation (IBM SkillsBuild & Vodafone Idea), and Neo Skillz.',
    accentColor: '#06b6d4',
  },
  {
    id: 'experience',
    tab: '03',
    label: 'PROFESSIONAL EXPERIENCE',
    shortTag: '5+ YEARS TRACK RECORD',
    sectionTitle: 'PROFESSIONAL EXPERIENCE // CAREER TIMELINE',
    tagline: 'Magicbricks, redBus India, Reliance PPM Services & ICICI Prudential milestones.',
    accentColor: '#f59e0b',
  },
  {
    id: 'projects',
    tab: '04',
    label: 'FEATURED PROJECTS',
    shortTag: '13+ PUBLIC REPOSITORIES',
    sectionTitle: 'FEATURED PROJECTS // PROJECT UNIVERSE',
    tagline: 'All public GitHub repositories, generative AI agents, RAG pipelines & analytics studies.',
    accentColor: '#76ff03',
  },
  {
    id: 'education',
    tab: '05',
    label: 'EDUCATION',
    shortTag: 'ACADEMIC DEGREES',
    sectionTitle: 'EDUCATION // ACADEMIC FOUNDATIONS',
    tagline: 'MCA at Amity University, PGDM at IMIS Bhubaneswar & B.Com foundations.',
    accentColor: '#38bdf8',
  },
  {
    id: 'certifications',
    tab: '06',
    label: 'CERTIFICATIONS',
    shortTag: '58 VERIFIED CREDENTIALS',
    sectionTitle: 'CERTIFICATIONS // CREDENTIAL GALLERY',
    tagline: 'Google Cloud badges, Coursera specializations, Forage simulations, Oracle & Anthropic.',
    accentColor: '#f59e0b',
  },
  {
    id: 'core-skills',
    tab: '07',
    label: 'CORE SKILLS & EXPERTISE',
    shortTag: '8 CAPABILITY CLUSTERS',
    sectionTitle: 'CORE SKILLS & EXPERTISE // STRATEGIC PILLARS',
    tagline: '8 capability clusters spanning Business Analytics, AI Strategy, GenAI & Product Intelligence.',
    accentColor: '#10b981',
  },
  {
    id: 'technical-skills',
    tab: '08',
    label: 'TECHNICAL SKILLS',
    shortTag: '3D TECH CONSTELLATION',
    sectionTitle: 'TECHNICAL SKILLS // TECHNOLOGY MATRIX',
    tagline: 'Interactive 3D constellation across Python, SQL, Power BI, Gemini, BigQuery, React & Cloud.',
    accentColor: '#22d3ee',
  },
  {
    id: 'contact',
    tab: '09',
    label: 'DIRECT COLLABORATION CHANNEL',
    shortTag: 'CONNECT WITH BADAL',
    sectionTitle: 'DIRECT COLLABORATION CHANNEL // CONTACT',
    tagline: 'Direct email, LinkedIn, GitHub, resume download & validated collaboration inquiry form.',
    accentColor: '#10b981',
  },
];
