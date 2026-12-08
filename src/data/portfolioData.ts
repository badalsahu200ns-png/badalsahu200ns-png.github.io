import profileJson from '../../portfolio-data/profile.json';
import internshipsJson from '../../portfolio-data/internships.json';
import experienceJson from '../../portfolio-data/experience.json';
import educationJson from '../../portfolio-data/education.json';
import certificationsJson from '../../portfolio-data/certifications.json';
import skillsJson from '../../portfolio-data/skills.json';
import projectsJson from '../../portfolio-data/projects.json';
import githubProjectsJson from '../../portfolio-data/github-projects.json';

export interface ProfileData {
  name: string;
  identityCode: string;
  systemTitle: string;
  headline: string;
  supportingTitle: string;
  summary: string;
  location: string;
  workplaceStatus: string;
  availability: string;
  workMode: string;
  timezone: string;
  email: string;
  linkedin: string;
  github: string;
  heroImage?: string;
  profileImage: string;
  profileCutout?: string;
  profileImageFallback: string;
  journeyImage?: string;
  careerImage?: string;
  contactImage?: string;
  cinematic: {
    video: string;
    poster: string;
    videoFallback: string;
  };
  corePillars: Array<{
    title: string;
    subtitle: string;
    description: string;
  }>;
}

export interface InternshipItem {
  id: string;
  organization: string;
  program?: string;
  platform?: string;
  role: string;
  mode?: string;
  duration?: string;
  startDate: string;
  endDate: string;
  period: string;
  status?: string;
  location: string;
  domain: string;
  description: string;
  responsibilities: string[];
  currentlyLearning?: string[];
  skills: string[];
  outcomes?: string;
}

export interface ExperienceNode {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  domain: string;
  highlightMetric?: string;
  responsibilities: string[];
  businessImpact: string;
  skills: string[];
}

export interface ImpactMetric {
  id: string;
  value: string;
  label: string;
  sublabel: string;
}

export interface ExperienceData {
  impactMetrics: ImpactMetric[];
  experiences: ExperienceNode[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  dates: string;
  location: string;
  relevantSubjects: string[];
  currentStatus: string;
  verifiedAcademicInfo: string;
  description: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  credentialId?: string | null;
  credentialUrl?: string | null;
  certificateImage?: string | null;
  verificationUrl?: string | null;
  status: 'Completed' | 'In Progress';
  category: string;
}

export interface CoreExpertiseCluster {
  id: string;
  category: string;
  tagline: string;
  clusters: string[];
}

export interface TechnicalSkillCategory {
  id: string;
  name: string;
  skills: string[];
}

export interface SkillsData {
  coreExpertise: CoreExpertiseCluster[];
  technicalCategories: TechnicalSkillCategory[];
}

export interface CuratedProject {
  repo: string;
  featured: boolean;
  priority: number;
  displayTitle: string;
  category: string;
  customDescription: string;
  problemStatement?: string;
  solution?: string;
  contribution?: string;
  architecture?: string;
  keyFeatures?: string[];
  technologyTags: string[];
  demoUrl?: string | null;
  repositoryUrl?: string | null;
  image?: string | null;
  video?: string | null;
  caseStudyUrl?: string | null;
  verifiedMetrics?: string;
  domainTheme?: string;
}

export interface GithubProject {
  name: string;
  fullName: string;
  description: string;
  githubUrl: string;
  homepage?: string | null;
  language?: string | null;
  topics: string[];
  stars: number;
  forks: number;
  updatedAt: string;
  pushedAt?: string;
  isArchived?: boolean;
}

export interface MergedProject {
  id: string;
  title: string;
  category: string;
  description: string;
  problemStatement: string;
  solution: string;
  contribution: string;
  architecture: string;
  keyFeatures: string[];
  technologies: string[];
  demoUrl?: string | null;
  githubUrl?: string | null;
  image?: string | null;
  video?: string | null;
  caseStudyUrl?: string | null;
  metrics: string;
  domainTheme: string;
  stars: number;
  forks: number;
  featured: boolean;
  priority: number;
  updatedAt?: string;
  source: 'curated' | 'github' | 'merged';
}

export const profileData: ProfileData = profileJson as ProfileData;
export const internshipsData: InternshipItem[] = internshipsJson as InternshipItem[];
export const experienceData: ExperienceData = experienceJson as ExperienceData;
export const educationData: EducationItem[] = educationJson as EducationItem[];
export const certificationsData: CertificationItem[] = certificationsJson as CertificationItem[];
export const skillsData: SkillsData = skillsJson as SkillsData;
export const curatedProjectsData: CuratedProject[] = projectsJson as CuratedProject[];
export const githubProjectsData: GithubProject[] = githubProjectsJson as GithubProject[];

export const GITHUB_REPOSITORIES_URL = 'https://github.com/badalsahu200ns-png?tab=repositories';

/**
 * Merge manually curated portfolio metadata with automatically synchronized GitHub repositories.
 * All public repositories receive equal visual importance and structured case-study metadata.
 */
export function getMergedProjects(): MergedProject[] {
  const mergedMap = new Map<string, MergedProject>();
  const normalizeKey = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

  // 1. Ingest curated projects
  curatedProjectsData.forEach((curated) => {
    mergedMap.set(normalizeKey(curated.repo), {
      id: curated.repo,
      title: curated.displayTitle,
      category: curated.category,
      description: curated.customDescription,
      problemStatement:
        curated.problemStatement ||
        'Solving high-friction analytical, operational, or user-experience bottlenecks with domain-specific software and intelligence.',
      solution: curated.solution || curated.customDescription,
      contribution:
        curated.contribution ||
        'Designed, architected, and implemented the end-to-end solution and verified documentation.',
      architecture:
        curated.architecture ||
        `${curated.technologyTags.slice(0, 3).join(' → ')} → Verified Output`,
      keyFeatures: curated.keyFeatures || curated.technologyTags,
      technologies: curated.technologyTags,
      demoUrl: curated.demoUrl,
      githubUrl: curated.repositoryUrl,
      image: curated.image,
      video: curated.video,
      caseStudyUrl: curated.caseStudyUrl,
      metrics: curated.verifiedMetrics || 'Verified Repository Implementation',
      domainTheme: curated.domainTheme || 'analytics',
      stars: 0,
      forks: 0,
      featured: true,
      priority: curated.priority,
      source: 'curated',
    });
  });

  // 2. Merge GitHub projects (excluding portfolio repo and profile metadata repo)
  githubProjectsData.forEach((gh, idx) => {
    if (gh.name.endsWith('.github.io') || gh.name === 'badalsahu200ns-png') {
      return;
    }
    const key = normalizeKey(gh.name);
    const existing = mergedMap.get(key);

    if (existing) {
      existing.stars = gh.stars;
      existing.forks = gh.forks;
      existing.updatedAt = gh.updatedAt;
      if (!existing.githubUrl && gh.githubUrl) {
        existing.githubUrl = gh.githubUrl;
      }
      if (!existing.demoUrl && gh.homepage) {
        existing.demoUrl = gh.homepage;
      }
      existing.source = 'merged';
    } else {
      const techs = gh.language
        ? [gh.language, ...gh.topics.slice(0, 3)]
        : gh.topics.slice(0, 4);
      mergedMap.set(key, {
        id: gh.name,
        title: gh.name.replace(/[-_]+/g, ' ').trim(),
        category: 'Public GitHub Repository',
        description: gh.description || 'Public open-source repository.',
        problemStatement: `Addressing real-world workflow requirements captured in ${gh.name}.`,
        solution: gh.description || 'Open-source implementation published on GitHub.',
        contribution: 'Authored and published the complete repository architecture and source code.',
        architecture: `${techs.join(' → ') || 'Source Code'} → GitHub Repository`,
        keyFeatures: techs.length > 0 ? techs : ['Open-Source Implementation'],
        technologies: techs.length > 0 ? techs : ['Source Code'],
        demoUrl: gh.homepage || null,
        githubUrl: gh.githubUrl,
        image: null,
        video: null,
        caseStudyUrl: null,
        metrics: gh.language ? `Primary stack: ${gh.language}` : 'Verified Public Repository',
        domainTheme: 'devtools',
        stars: gh.stars,
        forks: gh.forks,
        featured: true,
        priority: 20 + idx,
        updatedAt: gh.updatedAt,
        source: 'github',
      });
    }
  });

  return Array.from(mergedMap.values()).sort((a, b) => a.priority - b.priority);
}
