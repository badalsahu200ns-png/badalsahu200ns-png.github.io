export type RiderPosture = 'seated' | 'motorcycle' | 'standing' | 'cockpit';

export type CameraMode = 'chase' | 'cockpit' | 'interior' | 'cinematic' | 'arrival';

export type JourneyStageId =
  | 'VEHICLE_ARRIVAL'
  | 'BOARDING'
  | 'ENTRY'
  | 'RIDING'
  | 'JOURNEY'
  | 'ARRIVAL'
  | 'EXIT'
  | 'DESTINATION_REVEAL';

export interface DestinationConfig {
  id: string;
  tabNumber: string;
  missionLabel: string;
  title: string;
  vehicleName: string;
  vehicleRole: string;
  shortBadge: string;
  glbPath: string;
  departureStation: string;
  arrivalStation: string;
  riderPosture: RiderPosture;
  seatOffset: [number, number, number];
  boardingSideOffset: [number, number, number];
  cockpitCamOffset: [number, number, number];
  interiorCamOffset: [number, number, number];
  story: string;
  mood: string;
  primaryColor: string;
  accentColor: string;
  glowColor: string;
  backgroundColor: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  cameraStart: [number, number, number];
  cameraEnd: [number, number, number];
  speedLabel: string;
  destinationNode: string;
  durationMs: number;
}

export const CAMERA_MODE_LABELS: Record<CameraMode, string> = {
  chase: '3RD-PERSON CHASE',
  cockpit: '1ST-PERSON COCKPIT',
  interior: 'PASSENGER INTERIOR',
  cinematic: 'CINEMATIC TRACKING',
  arrival: 'ARRIVAL VIEW',
};

export const CAMERA_MODE_ORDER: CameraMode[] = [
  'chase',
  'cockpit',
  'interior',
  'cinematic',
  'arrival',
];

export const TRANSPORTATION_DESTINATIONS: Record<string, DestinationConfig> = {
  profile: {
    id: 'profile',
    tabNumber: '01',
    missionLabel: 'MISSION 01 — PROFILE',
    title: 'PROFILE // EXECUTIVE COMMAND',
    vehicleName: 'FUTURISTIC HOVERCRAFT',
    vehicleRole: 'Luxury Anti-Gravity Hovercraft',
    shortBadge: 'HOVERCRAFT — PROFILE SKYWAY',
    glbPath: '/models/vehicles/hovercraft.glb',
    departureStation: 'Techworks Hovercraft Station',
    arrivalStation: 'Profile Executive Destination',
    riderPosture: 'seated',
    seatOffset: [0, 0.14, -0.15],
    boardingSideOffset: [-2.1, 0.0, -0.2],
    cockpitCamOffset: [0, 0.78, -1.25],
    interiorCamOffset: [0.58, 0.82, 0.35],
    story: 'Explorer, your personal journey begins here. Board your hovercraft and discover the person behind this universe.',
    mood: 'Premium, confident, sophisticated, executive sci-fi',
    primaryColor: '#00e5ff',
    accentColor: '#10b981',
    glowColor: 'rgba(0, 229, 255, 0.4)',
    backgroundColor: '#0a1d37',
    fogColor: '#0c2340',
    fogNear: 20,
    fogFar: 160,
    cameraStart: [2.2, 2.1, 6.4],
    cameraEnd: [0, 1.4, 4.8],
    speedLabel: '420 KM/H // SKYLINE GLIDE',
    destinationNode: 'DESTINATION 01: PROFILE',
    durationMs: 9000,
  },
  internships: {
    id: 'internships',
    tabNumber: '02',
    missionLabel: 'MISSION 02 — INTERNSHIPS',
    title: 'CURRENT INTERNSHIPS // INNOVATION ZONE',
    vehicleName: 'PASSENGER DRONE',
    vehicleRole: 'Autonomous Air Taxi Drone',
    shortBadge: 'DRONE — INNOVATION ZONE',
    glbPath: '/models/vehicles/drone.glb',
    departureStation: 'Autonomous Skyport Pad',
    arrivalStation: 'Internship Research Centre',
    riderPosture: 'cockpit',
    seatOffset: [0, 0.04, -0.05],
    boardingSideOffset: [1.9, 0.0, 0.0],
    cockpitCamOffset: [0, 0.66, -1.05],
    interiorCamOffset: [-0.62, 0.7, 0.4],
    story: 'Your next destination is the Innovation Zone. Let\'s fly through the opportunities and experiences that shaped your technical journey.',
    mood: 'Innovation, exploration, practical learning',
    primaryColor: '#06b6d4',
    accentColor: '#10b981',
    glowColor: 'rgba(6, 182, 212, 0.4)',
    backgroundColor: '#07182e',
    fogColor: '#0a213e',
    fogNear: 15,
    fogFar: 150,
    cameraStart: [2.0, 2.0, 5.8],
    cameraEnd: [0, 1.3, 4.4],
    speedLabel: '180 M/S // AIR TAXI FLIGHT',
    destinationNode: 'DESTINATION 02: CURRENT INTERNSHIPS',
    durationMs: 9000,
  },
  experience: {
    id: 'experience',
    tabNumber: '03',
    missionLabel: 'MISSION 03 — PROFESSIONAL EXPERIENCE',
    title: 'PROFESSIONAL EXPERIENCE // EXPERIENCE EXPRESS',
    vehicleName: 'HIGH-SPEED MAGLEV TRAIN',
    vehicleRole: 'Autonomous Magnetic Express Rail',
    shortBadge: 'MAGLEV TRAIN — MILESTONE STATIONS',
    glbPath: '/models/vehicles/maglev-train.glb',
    departureStation: 'Career Origin Terminal',
    arrivalStation: 'Professional Experience Station',
    riderPosture: 'seated',
    seatOffset: [0, 0.28, -0.4],
    boardingSideOffset: [-2.0, 0.0, -0.4],
    cockpitCamOffset: [0, 1.08, -2.55],
    interiorCamOffset: [0.98, 1.0, 0.45],
    story: 'Every career has a journey. Board the experience express and explore the milestones, achievements and professional stations along the way.',
    mood: 'Momentum, growth, enterprise excellence',
    primaryColor: '#3b82f6',
    accentColor: '#10b981',
    glowColor: 'rgba(59, 130, 246, 0.4)',
    backgroundColor: '#0c1a38',
    fogColor: '#0e1f44',
    fogNear: 20,
    fogFar: 160,
    cameraStart: [2.4, 2.2, 7.0],
    cameraEnd: [0.4, 1.6, 5.4],
    speedLabel: '650 KM/H // MAGLEV EXPRESS',
    destinationNode: 'DESTINATION 03: PROFESSIONAL EXPERIENCE',
    durationMs: 9000,
  },
  projects: {
    id: 'projects',
    tabNumber: '04',
    missionLabel: 'MISSION 04 — PROJECTS',
    title: 'FEATURED PROJECTS // INNOVATION GALAXY',
    vehicleName: 'FUTURISTIC SPACECRAFT',
    vehicleRole: 'Deep-Space Explorer Vessel',
    shortBadge: 'SPACECRAFT — INNOVATION GALAXY',
    glbPath: '/models/vehicles/spacecraft.glb',
    departureStation: 'Orbital Hangar Alpha',
    arrivalStation: 'Project Exhibition Station',
    riderPosture: 'cockpit',
    seatOffset: [0, 0.08, -0.45],
    boardingSideOffset: [-2.1, 0.0, -0.4],
    cockpitCamOffset: [0, 0.78, -1.35],
    interiorCamOffset: [0.62, 0.74, 0.35],
    story: 'Welcome to the Innovation Galaxy. Every project represents an idea transformed into something real. Let\'s explore what has been created.',
    mood: 'Cinematic cutting-edge AI engineering & innovation',
    primaryColor: '#a855f7',
    accentColor: '#00e5ff',
    glowColor: 'rgba(168, 85, 247, 0.4)',
    backgroundColor: '#0a0d1e',
    fogColor: '#0e122b',
    fogNear: 20,
    fogFar: 160,
    cameraStart: [2.2, 2.0, 6.2],
    cameraEnd: [0, 1.4, 4.6],
    speedLabel: 'WARP 1.4 // ORBITAL FLIGHT',
    destinationNode: 'DESTINATION 04: FEATURED PROJECTS',
    durationMs: 9000,
  },
  education: {
    id: 'education',
    tabNumber: '05',
    missionLabel: 'MISSION 05 — EDUCATION',
    title: 'EDUCATION // KNOWLEDGE OCEAN',
    vehicleName: 'EXPLORATION SUBMARINE',
    vehicleRole: 'Deep-Sea Research Submersible',
    shortBadge: 'SUBMARINE — KNOWLEDGE OCEAN',
    glbPath: '/models/vehicles/submarine.glb',
    departureStation: 'Coastal Subsea Dock',
    arrivalStation: 'Underwater Research Station',
    riderPosture: 'cockpit',
    seatOffset: [0, 0.02, -0.98],
    boardingSideOffset: [-1.8, 0.2, -0.5],
    cockpitCamOffset: [0, 0.42, -2.08],
    interiorCamOffset: [0.72, 0.56, -0.4],
    story: 'Every explorer needs knowledge. Dive into the knowledge ocean and discover the educational foundation behind this journey.',
    mood: 'Prestigious, intelligent, forward-looking education',
    primaryColor: '#0284c7',
    accentColor: '#38bdf8',
    glowColor: 'rgba(2, 132, 199, 0.4)',
    backgroundColor: '#071d33',
    fogColor: '#0c2847',
    fogNear: 15,
    fogFar: 150,
    cameraStart: [2.2, 1.8, 6.0],
    cameraEnd: [0, 1.3, 4.6],
    speedLabel: '65 KNOTS // DEEP OCEAN DIVE',
    destinationNode: 'DESTINATION 05: EDUCATION & CREDENTIALS',
    durationMs: 9000,
  },
  certifications: {
    id: 'certifications',
    tabNumber: '06',
    missionLabel: 'MISSION 06 — CERTIFICATIONS',
    title: 'INDUSTRY CERTIFICATIONS // SKY PLATFORM',
    vehicleName: 'HOT-AIR BALLOON',
    vehicleRole: 'Stratospheric Observation Balloon',
    shortBadge: 'HOT-AIR BALLOON — SKY PLATFORM',
    glbPath: '/models/vehicles/hot-air-balloon.glb',
    departureStation: 'Valley Launch Meadow',
    arrivalStation: 'Certification Sky Platform',
    riderPosture: 'standing',
    seatOffset: [0, 0.08, 0.0],
    boardingSideOffset: [-1.8, 0.0, 0.0],
    cockpitCamOffset: [0, 1.12, -0.62],
    interiorCamOffset: [0.68, 1.08, 0.4],
    story: 'Knowledge takes you higher. Float above the world and explore the professional certifications that represent continuous learning.',
    mood: 'Achievement, growth, aerial mastery',
    primaryColor: '#f59e0b',
    accentColor: '#06b6d4',
    glowColor: 'rgba(245, 158, 11, 0.4)',
    backgroundColor: '#1e1b4b',
    fogColor: '#24205a',
    fogNear: 18,
    fogFar: 160,
    cameraStart: [2.8, 2.4, 7.6],
    cameraEnd: [0, 2.1, 6.2],
    speedLabel: 'STRATOSPHERE CLIMB // AERIAL VIEW',
    destinationNode: 'DESTINATION 06: INDUSTRY CERTIFICATIONS',
    durationMs: 9000,
  },
  'core-skills': {
    id: 'core-skills',
    tabNumber: '07',
    missionLabel: 'MISSION 07 — CORE SKILLS',
    title: 'CORE SKILLS // SKILLS ARENA',
    vehicleName: 'FUTURISTIC MOTORCYCLE',
    vehicleRole: 'High-Speed Cyber Superbike',
    shortBadge: 'MOTORCYCLE — NEON SKILLS ROAD',
    glbPath: '/models/vehicles/cyber-motorcycle.glb',
    departureStation: 'Neon Grid Outpost',
    arrivalStation: 'Skills Arena',
    riderPosture: 'motorcycle',
    seatOffset: [0, 0.42, 0.22],
    boardingSideOffset: [-1.5, 0.0, 0.15],
    cockpitCamOffset: [0, 1.34, -0.58],
    interiorCamOffset: [0.68, 1.15, 0.65],
    story: 'Every skill is an engine of progress. Start your next ride through the capabilities that power this professional journey.',
    mood: 'Dynamic, energetic, high-velocity mobility',
    primaryColor: '#10b981',
    accentColor: '#00e5ff',
    glowColor: 'rgba(16, 185, 129, 0.4)',
    backgroundColor: '#042018',
    fogColor: '#062920',
    fogNear: 15,
    fogFar: 140,
    cameraStart: [1.9, 1.8, 5.4],
    cameraEnd: [0, 1.3, 4.2],
    speedLabel: '280 KM/H // NEON ROAD SPRINT',
    destinationNode: 'DESTINATION 07: CORE SKILLS & EXPERTISE',
    durationMs: 9000,
  },
  'technical-skills': {
    id: 'technical-skills',
    tabNumber: '08',
    missionLabel: 'MISSION 08 — TECHNICAL SKILLS',
    title: 'TECHNICAL SKILLS // TECHNOLOGY HUB',
    vehicleName: 'AUTONOMOUS TRANSIT POD',
    vehicleRole: 'Transparent Futuristic Transit Pod',
    shortBadge: 'TRANSIT POD — TECH TUNNEL',
    glbPath: '/models/vehicles/transit-pod.glb',
    departureStation: 'Tech Transit Terminal',
    arrivalStation: 'Technical Skills Technology Hub',
    riderPosture: 'seated',
    seatOffset: [0, 0.18, 0.08],
    boardingSideOffset: [-1.9, 0.0, 0.0],
    cockpitCamOffset: [0, 0.94, -1.28],
    interiorCamOffset: [0.82, 0.95, 0.45],
    story: 'Welcome to the Technology Transit Network. Let\'s explore the tools, technologies and technical capabilities that power this universe.',
    mood: 'Precision, futuristic engineering, interconnected systems',
    primaryColor: '#818cf8',
    accentColor: '#00e5ff',
    glowColor: 'rgba(129, 140, 248, 0.4)',
    backgroundColor: '#130e30',
    fogColor: '#191240',
    fogNear: 15,
    fogFar: 150,
    cameraStart: [2.2, 1.9, 5.8],
    cameraEnd: [0, 1.3, 4.4],
    speedLabel: '980 GB/S // TRANSPARENT TUNNEL',
    destinationNode: 'DESTINATION 08: TECHNICAL SKILLS',
    durationMs: 9000,
  },
  contact: {
    id: 'contact',
    tabNumber: '09',
    missionLabel: 'MISSION 09 — COMMUNICATION',
    title: 'COMMUNICATION ENDPOINTS // GATEWAY AIRPORT',
    vehicleName: 'PASSENGER AEROPLANE',
    vehicleRole: 'Executive Futuristic Aeroplane',
    shortBadge: 'AEROPLANE — COMMUNICATION GATEWAY',
    glbPath: '/models/vehicles/aeroplane.glb',
    departureStation: 'Badal Skyport Gate 09',
    arrivalStation: 'Communication Gateway Airport',
    riderPosture: 'seated',
    seatOffset: [0, 0.28, -0.95],
    boardingSideOffset: [-2.1, 0.0, -1.15],
    cockpitCamOffset: [0, 1.12, -2.25],
    interiorCamOffset: [-0.72, 0.95, -0.25],
    story: 'Every great journey needs a connection. Take flight toward the final destination and connect with Badal.',
    mood: 'Welcoming, sophisticated, executive excellence',
    primaryColor: '#00e5ff',
    accentColor: '#f43f5e',
    glowColor: 'rgba(0, 229, 255, 0.4)',
    backgroundColor: '#081c34',
    fogColor: '#0c2444',
    fogNear: 20,
    fogFar: 170,
    cameraStart: [2.6, 2.2, 6.8],
    cameraEnd: [0, 1.6, 5.2],
    speedLabel: 'MACH 1.8 // AERIAL FLIGHT',
    destinationNode: 'DESTINATION 09: COMMUNICATION ENDPOINTS',
    durationMs: 9000,
  },
};

export const TRANSPORTATION_MODE_LIST = [
  { id: 'profile', tab: '01', label: 'HOVERCRAFT', mission: 'MISSION 01 — PROFILE' },
  { id: 'internships', tab: '02', label: 'DRONE', mission: 'MISSION 02 — INTERNSHIPS' },
  { id: 'experience', tab: '03', label: 'TRAIN', mission: 'MISSION 03 — PROFESSIONAL EXPERIENCE' },
  { id: 'projects', tab: '04', label: 'SPACECRAFT', mission: 'MISSION 04 — PROJECTS' },
  { id: 'education', tab: '05', label: 'SUBMARINE', mission: 'MISSION 05 — EDUCATION' },
  { id: 'certifications', tab: '06', label: 'BALLOON', mission: 'MISSION 06 — CERTIFICATIONS' },
  { id: 'core-skills', tab: '07', label: 'MOTORCYCLE', mission: 'MISSION 07 — CORE SKILLS' },
  { id: 'technical-skills', tab: '08', label: 'TRANSIT POD', mission: 'MISSION 08 — TECHNICAL SKILLS' },
  { id: 'contact', tab: '09', label: 'AEROPLANE', mission: 'MISSION 09 — COMMUNICATION' },
];

export function getJourneyStage(progress: number): {
  id: JourneyStageId;
  label: string;
  description: string;
  stageProgress: number;
} {
  if (progress < 0.14) {
    return {
      id: 'VEHICLE_ARRIVAL',
      label: '01 // VEHICLE ARRIVAL',
      description: 'Assigned transport approaching boarding platform',
      stageProgress: progress / 0.14,
    };
  }
  if (progress < 0.24) {
    return {
      id: 'BOARDING',
      label: '02 // BOARDING',
      description: 'Vehicle docked · Doors & boarding lights activated',
      stageProgress: (progress - 0.14) / 0.1,
    };
  }
  if (progress < 0.34) {
    return {
      id: 'ENTRY',
      label: '03 // PASSENGER ENTRY',
      description: 'Pilot entering & securing inside transport',
      stageProgress: (progress - 0.24) / 0.1,
    };
  }
  if (progress < 0.43) {
    return {
      id: 'RIDING',
      label: '04 // ENGAGING RIDE VIEW',
      description: 'Systems locked · Transitioning to rider perspective',
      stageProgress: (progress - 0.34) / 0.09,
    };
  }
  if (progress < 0.81) {
    return {
      id: 'JOURNEY',
      label: '05 // IN TRANSIT — LIVE CONTROL',
      description: 'W/S Throttle · A/D Steer · Space Brake · C Camera',
      stageProgress: (progress - 0.43) / 0.38,
    };
  }
  if (progress < 0.90) {
    return {
      id: 'ARRIVAL',
      label: '06 // DESTINATION ARRIVAL',
      description: 'Decelerating & docking at destination terminal',
      stageProgress: (progress - 0.81) / 0.09,
    };
  }
  if (progress < 0.96) {
    return {
      id: 'EXIT',
      label: '07 // DISEMBARKING',
      description: 'Doors open · Exiting transport onto destination deck',
      stageProgress: (progress - 0.90) / 0.06,
    };
  }
  return {
    id: 'DESTINATION_REVEAL',
    label: '08 // DESTINATION REVEAL',
    description: 'Destination unlocked · Loading portfolio module',
    stageProgress: (progress - 0.96) / 0.04,
  };
}
