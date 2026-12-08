import rawCertificationsJson from '../../portfolio-data/certifications.json';

export const GOOGLE_CLOUD_PUBLIC_PROFILE_URL =
  'https://www.skills.google/public_profiles/02f3c057-9d72-48f9-9783-b84993cac717';

export type CredentialType =
  | 'Course Certificate'
  | 'Specialization'
  | 'Job Simulation'
  | 'Skill Badge'
  | 'Professional Certification'
  | 'Hackathon Credential';

export const ISSUER_FILTERS = [
  'ALL CREDENTIALS',
  'GOOGLE',
  'GOOGLE CLOUD',
  'COURSERA',
  'FORAGE',
  'ANTHROPIC',
  'ORACLE',
  'IBM',
  'CISCO',
  'LINKEDIN',
  'ONEROADMAP',
  'OTHER',
] as const;

export type IssuerFilter = (typeof ISSUER_FILTERS)[number];

export const CERTIFICATION_CATEGORIES = [
  'All Credentials',
  'Artificial Intelligence',
  'Generative AI',
  'Google Cloud',
  'Data Analytics',
  'Cybersecurity',
  'Business & Strategy',
  'Marketing',
  'Consulting',
  'Professional Development',
] as const;

export type CertificationCategory = (typeof CERTIFICATION_CATEGORIES)[number];

export interface CertificationRecord {
  id: string;
  itemNumber: number;
  title: string;
  name: string;
  issuer: string;
  credentialId: string | null;
  url: string;
  verificationUrl: string;
  credentialUrl: string;
  certificateImage?: string | null;
  organization?: string;
  platform?: string;
  categories: string[];
  category: string;
  credentialType: CredentialType;
  issuerFilters: IssuerFilter[];
  isPdf: boolean;
  isGoogleCloudBadge: boolean;
  statusLabel: string;
  issueDate?: string;
}

interface RawCert {
  id: string;
  name: string;
  issuer: string;
  issueDate?: string;
  credentialId?: string | null;
  credentialUrl?: string | null;
  certificateImage?: string | null;
  organization?: string;
  platform?: string;
  verificationUrl?: string | null;
  status?: string;
  category: string;
}

function inferCredentialType(raw: RawCert): CredentialType {
  const url = (raw.verificationUrl || raw.credentialUrl || '').toLowerCase();
  const name = raw.name.toLowerCase();
  const issuer = raw.issuer.toLowerCase();

  if (issuer === 'forage' || name.includes('job simulation')) {
    return 'Job Simulation';
  }
  if (name.includes('hackathon') || issuer.includes('tcs ion')) {
    return 'Hackathon Credential';
  }
  if (url.includes('/specialization') || name.includes('specialization')) {
    return 'Specialization';
  }
  if (
    url.includes('skills.google') ||
    url.includes('credly.com') ||
    name.includes('skill badge')
  ) {
    return 'Skill Badge';
  }
  if (
    issuer === 'oracle' ||
    issuer === 'oneroadmap' ||
    issuer === 'linkedin' ||
    name.includes('certification')
  ) {
    return 'Professional Certification';
  }
  return 'Course Certificate';
}

function inferIssuerFilters(raw: RawCert): IssuerFilter[] {
  const tags = new Set<IssuerFilter>(['ALL CREDENTIALS']);
  const issuer = raw.issuer.toLowerCase();
  const url = (raw.verificationUrl || raw.credentialUrl || '').toLowerCase();
  const cat = raw.category.toLowerCase();

  if (issuer === 'google') {
    tags.add('GOOGLE');
  }
  if (
    url.includes('skills.google') ||
    cat.includes('google cloud') ||
    raw.name.toLowerCase().includes('google cloud')
  ) {
    tags.add('GOOGLE CLOUD');
  }
  if (issuer === 'coursera' || url.includes('coursera.org')) {
    tags.add('COURSERA');
  }
  if (issuer === 'forage') {
    tags.add('FORAGE');
  }
  if (issuer === 'anthropic') {
    tags.add('ANTHROPIC');
  }
  if (issuer === 'oracle') {
    tags.add('ORACLE');
  }
  if (issuer === 'ibm') {
    tags.add('IBM');
  }
  if (issuer === 'cisco') {
    tags.add('CISCO');
  }
  if (issuer === 'linkedin') {
    tags.add('LINKEDIN');
  }
  if (issuer === 'oneroadmap') {
    tags.add('ONEROADMAP');
  }

  // If no specific named issuer matched besides ALL CREDENTIALS
  const knownNamed = [
    'GOOGLE',
    'GOOGLE CLOUD',
    'COURSERA',
    'FORAGE',
    'ANTHROPIC',
    'ORACLE',
    'IBM',
    'CISCO',
    'LINKEDIN',
    'ONEROADMAP',
  ];
  const hasKnown = knownNamed.some((k) => tags.has(k as IssuerFilter));
  if (!hasKnown || issuer.includes('kennesaw') || issuer.includes('tcs') || issuer.includes('mckinsey')) {
    tags.add('OTHER');
  }

  return Array.from(tags);
}

function inferCategories(raw: RawCert): string[] {
  const cats = new Set<string>();
  const lowerName = raw.name.toLowerCase();
  const hasAi = /\b(ai|artificial intelligence|machine learning)\b/.test(lowerName);
  const hasGenerativeAi = /generative|gen ai|gemini|claude|prompt|agentic/.test(lowerName);
  if (hasAi) cats.add('Artificial Intelligence');
  if (hasGenerativeAi) cats.add('Generative AI');
  if (
    lowerName.includes('google cloud') ||
    raw.issuer.toLowerCase().includes('google cloud') ||
    (raw.verificationUrl || '').includes('skills.google')
  ) cats.add('Google Cloud');
  if (/analytics|data analyst|data analysis|excel|big data/.test(lowerName)) cats.add('Data Analytics');
  if (/cyber|security|threat/.test(lowerName)) cats.add('Cybersecurity');
  if (/business|strategy|negotiation|management|six sigma|leadership/.test(lowerName)) {
    cats.add('Business & Strategy');
  }
  if (/marketing|retailing|channel management/.test(lowerName)) cats.add('Marketing');
  if (/consult|advisors/.test(lowerName)) cats.add('Consulting');
  if (/professional|career|law|hackathon|foundations|fundamentals/.test(lowerName)) {
    cats.add('Professional Development');
  }
  if (!cats.size) cats.add('Professional Development');
  return Array.from(cats);
}

function normalizeUrlForDedup(url: string): string {
  return url.split('?')[0].trim().toLowerCase();
}

function buildDeduplicatedCertifications(): CertificationRecord[] {
  const rawList = rawCertificationsJson as RawCert[];
  const seenIds = new Set<string>();
  const seenUrls = new Set<string>();
  const result: CertificationRecord[] = [];

  for (const raw of rawList) {
    const url = (raw.verificationUrl || raw.credentialUrl || '').trim();
    const normUrl = normalizeUrlForDedup(url);
    const credId = raw.credentialId ? raw.credentialId.trim().toLowerCase() : null;

    if (credId && seenIds.has(credId)) continue;
    if (normUrl && seenUrls.has(normUrl)) continue;

    if (credId) seenIds.add(credId);
    if (normUrl) seenUrls.add(normUrl);

    const isPdf = normUrl.endsWith('.pdf');
    const isGoogleCloudBadge =
      normUrl.includes('skills.google') ||
      raw.category === 'Cloud & Google Cloud' ||
      raw.name.toLowerCase().includes('google cloud');
    const credentialType = inferCredentialType(raw);

    result.push({
      id: raw.id,
      itemNumber: result.length + 1,
      title: raw.name,
      name: raw.name,
      issuer: raw.issuer,
      credentialId: raw.credentialId || null,
      url,
      verificationUrl: url,
      credentialUrl: url,
      certificateImage: raw.certificateImage || null,
      organization:
        raw.organization ||
        (raw.issuer === 'Forage' && raw.name.includes(' - ')
          ? raw.name.split(' - ')[0]
          : raw.issuer),
      platform: raw.platform || (raw.issuer === 'Forage' ? 'Forage' : ''),
      categories: inferCategories(raw),
      category: raw.category,
      credentialType,
      issuerFilters: inferIssuerFilters(raw),
      isPdf,
      isGoogleCloudBadge,
      statusLabel: isPdf
        ? 'PDF Certificate Available'
        : isGoogleCloudBadge
        ? 'Google Cloud Badge'
        : credentialType,
      issueDate: raw.issueDate || '',
    });
  }

  return result;
}

export const certificationsDataList: CertificationRecord[] = buildDeduplicatedCertifications();
export const certifications = certificationsDataList;
