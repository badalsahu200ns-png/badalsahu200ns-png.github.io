import { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WebGLErrorBoundary } from '../common/WebGLErrorBoundary';

export type WorldArtifactKind =
  | 'profile'
  | 'internships'
  | 'experience'
  | 'projects'
  | 'education'
  | 'certifications'
  | 'core-skills'
  | 'technical-skills'
  | 'contact';

interface WorldDestinationStage3DProps {
  kind: WorldArtifactKind;
  title: string;
  subtitle?: string;
  heightClass?: string;
}

const WORLD_THEMES: Record<
  WorldArtifactKind,
  { primary: string; secondary: string; accent: string; label: string }
> = {
  profile: { primary: '#10b981', secondary: '#cbd5e1', accent: '#76ff03', label: 'OBSERVATORY CORE // PROFILE' },
  internships: { primary: '#06b6d4', secondary: '#10b981', accent: '#f59e0b', label: 'CLOUD SANDBOX // INTERNSHIPS' },
  experience: { primary: '#f59e0b', secondary: '#cbd5e1', accent: '#10b981', label: 'TRAJECTORY GYROSCOPE // CAREER' },
  projects: { primary: '#76ff03', secondary: '#10b981', accent: '#f59e0b', label: 'PROJECT GALAXY // 13+ SYSTEMS' },
  education: { primary: '#38bdf8', secondary: '#e2e8f0', accent: '#10b981', label: 'ACADEMIC MONOLITH // DEGREES' },
  certifications: { primary: '#f59e0b', secondary: '#10b981', accent: '#ffffff', label: 'CREDENTIAL VAULT // 58 VERIFIED' },
  'core-skills': { primary: '#10b981', secondary: '#76ff03', accent: '#cbd5e1', label: 'CAPABILITY MATRIX // 8 PILLARS' },
  'technical-skills': { primary: '#34d399', secondary: '#06b6d4', accent: '#f59e0b', label: 'TECH CONSTELLATION // STACK' },
  contact: { primary: '#10b981', secondary: '#f59e0b', accent: '#cbd5e1', label: 'SIGNAL BEACON // DIRECT LINK' },
};

function WorldArtifactMesh({ kind, reducedMotion }: { kind: WorldArtifactKind; reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  const theme = WORLD_THEMES[kind];

  const orbitCoords = useMemo(() => {
    const pts: [number, number, number][] = [];
    const count = 6;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      pts.push([Math.cos(a) * 1.65, Math.sin(a * 2) * 0.35, Math.sin(a) * 1.65]);
    }
    return pts;
  }, []);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.28;
      groupRef.current.position.y = Math.sin(t * 1.5) * 0.08;
    }
    if (ringARef.current) ringARef.current.rotation.z += delta * 0.45;
    if (ringBRef.current) ringBRef.current.rotation.x -= delta * 0.35;
    if (coreRef.current) coreRef.current.rotation.y -= delta * 0.5;
  });

  return (
    <group ref={groupRef}>
      {/* Central Distinct Geometry per Destination World */}
      {kind === 'projects' || kind === 'technical-skills' ? (
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[0.78, 1]} />
          <meshStandardMaterial color="#0f172a" metalness={0.92} roughness={0.18} wireframe />
        </mesh>
      ) : kind === 'certifications' || kind === 'education' ? (
        <mesh ref={coreRef}>
          <octahedronGeometry args={[0.85, 0]} />
          <meshStandardMaterial
            color="#111827"
            metalness={0.92}
            roughness={0.15}
            emissive={theme.primary}
            emissiveIntensity={0.28}
          />
        </mesh>
      ) : kind === 'experience' || kind === 'internships' ? (
        <mesh ref={coreRef} rotation={[0.3, 0, 0.2]}>
          <torusKnotGeometry args={[0.52, 0.14, 96, 16]} />
          <meshStandardMaterial
            color={theme.secondary}
            metalness={0.94}
            roughness={0.16}
            emissive={theme.primary}
            emissiveIntensity={0.25}
          />
        </mesh>
      ) : (
        <mesh ref={coreRef}>
          <dodecahedronGeometry args={[0.76, 0]} />
          <meshStandardMaterial
            color="#0b111b"
            metalness={0.9}
            roughness={0.2}
            emissive={theme.primary}
            emissiveIntensity={0.32}
          />
        </mesh>
      )}

      {/* Inner Luminous Core */}
      <mesh>
        <sphereGeometry args={[0.32, 20, 20]} />
        <meshBasicMaterial color={theme.primary} transparent opacity={0.85} />
      </mesh>

      {/* Titanium & Emerald Gyroscope Rings */}
      <mesh ref={ringARef} rotation={[Math.PI / 2.6, 0.2, 0]}>
        <torusGeometry args={[1.35, 0.03, 12, 64]} />
        <meshStandardMaterial color={theme.primary} emissive={theme.primary} emissiveIntensity={0.8} metalness={0.9} />
      </mesh>
      <mesh ref={ringBRef} rotation={[0.4, Math.PI / 3, 0]}>
        <torusGeometry args={[1.65, 0.022, 12, 64]} />
        <meshStandardMaterial color={theme.secondary} metalness={0.95} roughness={0.2} />
      </mesh>

      {/* Orbiting Satellite Nodes */}
      {orbitCoords.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[0.075, 12, 12]} />
          <meshBasicMaterial color={idx % 2 === 0 ? theme.accent : theme.primary} />
        </mesh>
      ))}
    </group>
  );
}

export function WorldDestinationStage3D({
  kind,
  title,
  subtitle,
  heightClass = 'h-44 sm:h-52',
}: WorldDestinationStage3DProps) {
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const theme = WORLD_THEMES[kind];

  return (
    <div
      className={`relative w-full ${heightClass} rounded-2xl border border-white/10 bg-gradient-to-r from-[#070b11]/95 via-[#0a1019]/90 to-[#06090e]/95 overflow-hidden mb-8 shadow-[0_20px_50px_rgba(0,0,0,0.65)]`}
    >
      {/* Ambient Radial Highlight */}
      <div
        className="absolute -right-12 -top-16 w-72 h-72 rounded-full blur-3xl opacity-25 pointer-events-none"
        style={{ backgroundColor: theme.primary }}
      />

      <div className="relative z-10 h-full grid grid-cols-1 md:grid-cols-12 items-center px-5 sm:px-8 gap-4">
        <div className="md:col-span-7 flex flex-col justify-center">
          <div className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-xs tracking-[0.22em] uppercase mb-1.5" style={{ color: theme.primary }}>
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: theme.primary }} />
            <span>{theme.label}</span>
          </div>
          <h3 className="text-xl sm:text-2xl lg:text-3xl font-display font-extrabold text-white tracking-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="font-mono text-xs text-slate-400 mt-1.5 max-w-xl leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        <div className="hidden md:block md:col-span-5 h-full">
          <WebGLErrorBoundary
            fallback={
              <div className="w-full h-full flex items-center justify-end font-mono text-[11px] text-emerald-400">
                [OBSERVATORY 3D ARTIFACT READY]
              </div>
            }
          >
            <Canvas
              camera={{ position: [0, 0.4, 4.1], fov: 42 }}
              dpr={[1, 1.5]}
              gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
            >
              <ambientLight intensity={0.6} />
              <directionalLight position={[4, 5, 4]} intensity={2.0} color="#ffffff" />
              <pointLight position={[-3, -2, 2]} intensity={1.8} color={theme.primary} />
              <WorldArtifactMesh kind={kind} reducedMotion={reducedMotion} />
            </Canvas>
          </WebGLErrorBoundary>
        </div>
      </div>
    </div>
  );
}

export default WorldDestinationStage3D;
