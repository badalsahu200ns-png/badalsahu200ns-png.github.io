import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = async (relativePath) =>
  JSON.parse(await readFile(path.join(root, relativePath), 'utf8'));

test('all 58 credential records have unique IDs, unique URLs, and usable links', async () => {
  const credentials = await readJson('portfolio-data/certifications.json');
  assert.equal(credentials.length, 58);
  assert.equal(new Set(credentials.map((entry) => entry.id)).size, 58);
  assert.equal(new Set(credentials.map((entry) => entry.credentialUrl)).size, 58);
  assert.equal(credentials.filter((entry) => entry.certificateImage).length, 3);
  assert.ok(credentials.filter((entry) => entry.certificateImage).every((entry) => new URL(entry.certificateImage).protocol === 'https:'));

  for (const credential of credentials) {
    assert.ok(credential.name.trim(), `missing title on ${credential.id}`);
    assert.ok(credential.issuer.trim(), `missing issuer on ${credential.id}`);
    assert.equal(new URL(credential.credentialUrl).protocol, 'https:');
    assert.equal(credential.verificationUrl, credential.credentialUrl);
  }
});

test('the nine direct hub destinations match the nine supported application sections', async () => {
  const [app, destinationData] = await Promise.all([
    readFile(path.join(root, 'src/App.tsx'), 'utf8'),
    readFile(path.join(root, 'src/data/navigationDestinations.ts'), 'utf8'),
  ]);
  const validSectionsBlock = app.match(/const VALID_SECTIONS = \[([\s\S]*?)\];/);
  assert.ok(validSectionsBlock, 'VALID_SECTIONS declaration is present');
  const validSections = [...validSectionsBlock[1].matchAll(/'([^']+)'/g)].map((match) => match[1]);
  const destinations = [...destinationData.matchAll(/^\s+id: '([^']+)'/gm)].map((match) => match[1]);

  assert.equal(destinations.length, 9);
  assert.equal(new Set(destinations).size, 9);
  assert.deepEqual(destinations, validSections);
});

test('the supplied Edunet AI and Cloud internship appears once with exact details', async () => {
  const internships = await readJson('portfolio-data/internships.json');
  const entries = internships.filter((entry) => entry.id === 'edunet-ai-cloud-internship');
  assert.equal(entries.length, 1);

  const [internship] = entries;
  assert.equal(internship.role, 'AI & Cloud Intern');
  assert.equal(internship.organization, 'Edunet Foundation');
  assert.equal(internship.platform, 'IBM SkillsBuild');
  assert.equal(internship.location, 'Remote');
  assert.equal(internship.startDate, 'October 2026');
  assert.equal(internship.endDate, 'November 2026');
  assert.equal(internship.status, 'Completed');
  const expectedResponsibilities = [
    'Developed foundational knowledge in Artificial Intelligence and Cloud Computing through hands-on projects.',
    'Completed industry-relevant technical courses via the IBM SkillsBuild e-learning platform.',
    'Participated in mentor-led sessions and expert masterclasses to enhance technical competencies.',
    'Strengthened problem-solving and project presentation skills through real-world applications.',
  ];
  assert.deepEqual(internship.responsibilities, expectedResponsibilities);
  for (const sentence of expectedResponsibilities) assert.ok(internship.description.includes(sentence));
});

test('required credential categories and profile links are present', async () => {
  const [certificationData, certificationView] = await Promise.all([
    readFile(path.join(root, 'src/data/certifications.ts'), 'utf8'),
    readFile(path.join(root, 'src/components/views/CertificationsView.tsx'), 'utf8'),
  ]);
  const categoriesBlock = certificationData.match(/export const CERTIFICATION_CATEGORIES = \[([\s\S]*?)\] as const/);
  assert.ok(categoriesBlock, 'credential category list is present');
  const categories = [...categoriesBlock[1].matchAll(/'([^']+)'/g)].map((match) => match[1]);
  assert.deepEqual(categories.slice(1), [
    'Artificial Intelligence',
    'Generative AI',
    'Google Cloud',
    'Data Analytics',
    'Cybersecurity',
    'Business & Strategy',
    'Marketing',
    'Consulting',
    'Professional Development',
  ]);
  assert.match(certificationView, /https:\/\/www\.credly\.com\/users\/badal-kumar-sahu\/badges\/credly/);
  assert.match(certificationData, /https:\/\/www\.skills\.google\/public_profiles\/02f3c057-9d72-48f9-9783-b84993cac717/);
  assert.match(certificationView, /VIEW MY CREDLY BADGES/);
  assert.match(certificationView, /VIEW MY GOOGLE CLOUD SKILLS/);
  assert.doesNotMatch(certificationView, /cdn\.credly\.com\/assets\/structure\/logo/);
});

test('vehicle navigation is absent while the shared cinematic spacecraft remains', async () => {
  const sourceRoot = path.join(root, 'src');
  const files = [];
  const collect = async (directory) => {
    for (const item of await readdir(directory, { withFileTypes: true })) {
      const itemPath = path.join(directory, item.name);
      if (item.isDirectory()) await collect(itemPath);
      else if (/\.(tsx?|jsx?)$/.test(item.name)) files.push(itemPath);
    }
  };
  await collect(sourceRoot);
  const sources = await Promise.all(files.map((file) => readFile(file, 'utf8')));
  const combined = sources.join('\n');
  assert.doesNotMatch(combined, /components\/transportation\//i);
  assert.doesNotMatch(combined, /\bIN_TRANSIT\b|startVehicleAudio|stopVehicleAudio|updateVehicleThrottle/);
  assert.match(combined, /Spacecraft3D/);
});

test('the homepage opens directly with nine section links and no active 3D world flow', async () => {
  const [app, homepage, footer, technicalSkills] = await Promise.all([
    readFile(path.join(root, 'src/App.tsx'), 'utf8'),
    readFile(path.join(root, 'src/components/ProfessionalHomepage.tsx'), 'utf8'),
    readFile(path.join(root, 'src/components/Footer.tsx'), 'utf8'),
    readFile(path.join(root, 'src/components/views/TechnicalSkillsView.tsx'), 'utf8'),
  ]);

  assert.doesNotMatch(app, /SolarSystemEntry|CinematicSpaceflightScene|WorldNavigationHub|GameTitleScreen|WorldDestinationStage3D/);
  const menuBlock = homepage.match(/const sections = \[([\s\S]*?)\];/);
  assert.ok(menuBlock, 'the portfolio section menu is present');
  const menuIds = [...menuBlock[1].matchAll(/id: '([^']+)'/g)].map((match) => match[1]);
  assert.deepEqual(menuIds, ['profile', 'internships', 'experience', 'projects', 'education', 'certifications', 'core-skills', 'technical-skills', 'contact']);
  assert.match(homepage, /autoPlay muted loop playsInline preload="metadata"/);
  assert.match(homepage, /profileData\.cinematic\.video/);
  assert.match(homepage, /media\/profile\/badal-portrait\.png/);
  for (const sectionId of menuIds) assert.ok(footer.includes(`href="#${sectionId}"`), `footer link missing for ${sectionId}`);
  assert.doesNotMatch(technicalSkills, /SkillsConstellation|WorldDestinationStage3D|WebGLErrorBoundary/);
});

