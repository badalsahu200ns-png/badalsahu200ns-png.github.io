import { useState, useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Gift, RotateCw, Rocket, X, Sparkles } from 'lucide-react';
import { WebGLErrorBoundary } from '../common/WebGLErrorBoundary';
import { soundEngine } from '../../utils/soundEngine';

export interface GiftBoxAndIDCard3DProps {
  visitorName?: string;
  frontTextureUrl?: string | null;
  backTextureUrl?: string | null;
  onLaunchJourney: () => void;
  reducedMotion?: boolean;
}

function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Generates the exact matte-black Visitor Edition front card artwork as a crisp CanvasTexture
 * when `first side.png` is not supplied in the repository.
 */
function createFrontCardTexture(displayVisitor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 1152;
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;

  // Matte obsidian black plastic surface
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#0d1016');
  bg.addColorStop(0.5, '#07090d');
  bg.addColorStop(1, '#040508');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle metallic edge border
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  // Inner emerald precision accent border
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, w - 68, h - 68);

  // Lanyard slot cutout graphic at top center
  ctx.fillStyle = '#020305';
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(w / 2 - 58, 52, 116, 22, 11);
  ctx.fill();
  ctx.stroke();

  // Subtle emerald radial glow behind emblem
  const glow = ctx.createRadialGradient(w / 2, 360, 20, w / 2, 360, 280);
  glow.addColorStop(0, 'rgba(16, 185, 129, 0.16)');
  glow.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 80, w, 560);

  ctx.textAlign = 'center';

  // "WELCOME TO"
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 28px "JetBrains Mono", monospace';
  ctx.fillText('WELCOME TO', w / 2, 185);

  // "BADAL'S"
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 94px "Space Grotesk", sans-serif';
  ctx.fillText("BADAL'S", w / 2, 300);

  // "WORLD"
  const worldGrad = ctx.createLinearGradient(180, 0, w - 180, 0);
  worldGrad.addColorStop(0, '#10b981');
  worldGrad.addColorStop(0.5, '#76ff03');
  worldGrad.addColorStop(1, '#34d399');
  ctx.fillStyle = worldGrad;
  ctx.font = '900 104px "Space Grotesk", sans-serif';
  ctx.fillText('WORLD', w / 2, 405);

  // Divider line
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(110, 460);
  ctx.lineTo(w - 110, 460);
  ctx.stroke();

  // "PORTFOLIO VISITORS EDITION"
  ctx.fillStyle = '#f59e0b';
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.fillText('PORTFOLIO VISITORS EDITION', w / 2, 520);

  // Visitor Credential Box
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.38)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(78, 595, w - 156, 220, 18);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('VISITOR......', 112, 650);

  // Personalized Visitor Name
  ctx.fillStyle = '#ffffff';
  const cleanName = displayVisitor.toUpperCase().slice(0, 20);
  ctx.font = cleanName.length > 14 ? '800 38px "Space Grotesk", sans-serif' : '800 46px "Space Grotesk", sans-serif';
  ctx.fillText(cleanName, 112, 725);

  // Active status dot & tag
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.arc(122, 774, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6ee7b7';
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillText('CLEARANCE: ALL-ACCESS EXPLORER', 142, 781);

  // Bottom bar code accent lines
  ctx.fillStyle = 'rgba(148, 163, 184, 0.3)';
  for (let i = 0; i < 28; i++) {
    const barW = i % 3 === 0 ? 10 : i % 2 === 0 ? 5 : 3;
    ctx.fillRect(110 + i * 20, 910, barW, 56);
  }

  // "BADALSAHU200NS-PNG-GITHUB.IO"
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText('BADALSAHU200NS-PNG-GITHUB.IO', w / 2, 1040);

  ctx.fillStyle = '#64748b';
  ctx.font = '500 17px "JetBrains Mono", monospace';
  ctx.fillText("BADAL'S WORLD 2.0 // CLICK CARD TO FLIP", w / 2, 1086);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates a neutral configurable reverse texture when `second side.png` is absent.
 * Does NOT invent original reverse artwork; explicitly notes configurability.
 */
function createConfigurableBackTexture(displayVisitor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 1152;
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = '#07090e';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
  ctx.lineWidth = 5;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  // Top magnetic stripe
  ctx.fillStyle = '#111827';
  ctx.fillRect(24, 110, w - 48, 86);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#10b981';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText("BADAL'S WORLD 2.0 // REVERSE", w / 2, 360);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 32px "Space Grotesk", sans-serif';
  ctx.fillText(displayVisitor.toUpperCase(), w / 2, 430);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(92, 520, w - 184, 240);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText('CONFIGURABLE REVERSE FACE', w / 2, 610);
  ctx.fillStyle = '#64748b';
  ctx.font = '400 18px "JetBrains Mono", monospace';
  ctx.fillText('Supports second side.png texture', w / 2, 655);
  ctx.fillText('when supplied in assets.', w / 2, 688);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('BADALSAHU200NS-PNG-GITHUB.IO', w / 2, 1020);
  ctx.fillStyle = '#10b981';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('CLICK TO RETURN TO FRONT', w / 2, 1072);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Creates an extruded rounded rectangle BufferGeometry for realistic matte plastic card depth */
function createRoundedCardGeometry(width: number, height: number, radius: number, depth: number) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.015,
    bevelThickness: 0.015,
  });
  geo.center();
  return geo;
}

interface MiniPreviewProps {
  reducedMotion: boolean;
}

function MiniGiftBoxMesh({ reducedMotion }: MiniPreviewProps) {
  const groupRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const particlePositions = useMemo(() => {
    const rand = seededRandom(7001);
    const count = 28;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (rand() - 0.5) * 2.2;
      arr[i * 3 + 1] = (rand() - 0.2) * 2.0;
      arr[i * 3 + 2] = (rand() - 0.5) * 2.2;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.65;
      groupRef.current.position.y = Math.sin(t * 2.1) * 0.11;
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.y -= delta * 0.25;
      const pos = particlesRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < pos.length / 3; i++) {
        pos[i * 3 + 1] += delta * 0.45;
        if (pos[i * 3 + 1] > 1.5) pos[i * 3 + 1] = -0.7;
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <group>
      <group ref={groupRef} rotation={[0.25, 0.5, 0]}>
        {/* Box Body */}
        <mesh position={[0, -0.1, 0]} castShadow>
          <boxGeometry args={[1.25, 0.95, 1.25]} />
          <meshStandardMaterial color="#0b0e14" metalness={0.55} roughness={0.35} />
        </mesh>
        {/* Metallic Emerald Trim */}
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[1.28, 0.96, 0.22]} />
          <meshStandardMaterial color="#10b981" metalness={0.9} roughness={0.2} emissive="#059669" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[0.22, 0.96, 1.28]} />
          <meshStandardMaterial color="#10b981" metalness={0.9} roughness={0.2} emissive="#059669" emissiveIntensity={0.35} />
        </mesh>
        {/* Box Lid */}
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[1.34, 0.24, 1.34]} />
          <meshStandardMaterial color="#111622" metalness={0.65} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <boxGeometry args={[1.37, 0.25, 0.24]} />
          <meshStandardMaterial color="#34d399" metalness={0.92} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <boxGeometry args={[0.24, 0.25, 1.37]} />
          <meshStandardMaterial color="#34d399" metalness={0.92} roughness={0.18} />
        </mesh>
        {/* Ribbon Bow */}
        <mesh position={[-0.22, 0.68, 0]} rotation={[0.2, 0, 0.45]}>
          <torusGeometry args={[0.18, 0.055, 12, 24]} />
          <meshStandardMaterial color="#10b981" metalness={0.95} roughness={0.15} emissive="#10b981" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[0.22, 0.68, 0]} rotation={[0.2, 0, -0.45]}>
          <torusGeometry args={[0.18, 0.055, 12, 24]} />
          <meshStandardMaterial color="#10b981" metalness={0.95} roughness={0.15} emissive="#10b981" emissiveIntensity={0.35} />
        </mesh>
      </group>

      {/* Soft Green Rising Particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particlePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.08} color="#34d399" transparent opacity={0.8} />
      </points>
    </group>
  );
}

interface StageSceneProps {
  displayVisitor: string;
  frontTexUrl?: string | null;
  backTexUrl?: string | null;
  isFlipped: boolean;
  onToggleFlip: () => void;
  reducedMotion: boolean;
}

function GiftUnboxAndCardStage({
  displayVisitor,
  frontTexUrl,
  backTexUrl,
  isFlipped,
  onToggleFlip,
  reducedMotion,
}: StageSceneProps) {
  const { camera } = useThree();
  const boxGroupRef = useRef<THREE.Group>(null);
  const lidGroupRef = useRef<THREE.Group>(null);
  const ribbonGroupRef = useRef<THREE.Group>(null);
  const cardAssemblyRef = useRef<THREE.Group>(null);
  const cardFlipRef = useRef<THREE.Group>(null);
  const emeraldLightRef = useRef<THREE.PointLight>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const elapsedRef = useRef(0);
  const currentFlipAngle = useRef(0);

  // Textures (with configurable optional image paths)
  const defaultFrontTex = useMemo(() => createFrontCardTexture(displayVisitor), [displayVisitor]);
  const defaultBackTex = useMemo(() => createConfigurableBackTexture(displayVisitor), [displayVisitor]);
  const [loadedFront, setLoadedFront] = useState<{ url: string; tex: THREE.Texture } | null>(null);
  const [loadedBack, setLoadedBack] = useState<{ url: string; tex: THREE.Texture } | null>(null);

  useEffect(() => {
    if (!frontTexUrl) return;
    let mounted = true;
    new THREE.TextureLoader().load(
      frontTexUrl,
      (tex) => {
        if (mounted) {
          tex.colorSpace = THREE.SRGBColorSpace;
          setLoadedFront({ url: frontTexUrl, tex });
        } else {
          tex.dispose();
        }
      },
      undefined,
      () => {
        if (mounted) setLoadedFront(null);
      }
    );
    return () => {
      mounted = false;
    };
  }, [frontTexUrl]);

  useEffect(() => {
    if (!backTexUrl) return;
    let mounted = true;
    new THREE.TextureLoader().load(
      backTexUrl,
      (tex) => {
        if (mounted) {
          tex.colorSpace = THREE.SRGBColorSpace;
          setLoadedBack({ url: backTexUrl, tex });
        } else {
          tex.dispose();
        }
      },
      undefined,
      () => {
        if (mounted) setLoadedBack(null);
      }
    );
    return () => {
      mounted = false;
    };
  }, [backTexUrl]);

  useEffect(() => {
    return () => {
      defaultFrontTex.dispose();
      defaultBackTex.dispose();
      loadedFront?.tex.dispose();
      loadedBack?.tex.dispose();
    };
  }, [defaultFrontTex, defaultBackTex, loadedFront, loadedBack]);

  const cardGeo = useMemo(() => createRoundedCardGeometry(1.56, 2.34, 0.12, 0.045), []);
  useEffect(() => {
    return () => cardGeo.dispose();
  }, [cardGeo]);

  const particleData = useMemo(() => {
    const rand = seededRandom(8008);
    const count = 90;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r = rand() * 1.4;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = -0.8 + rand() * 3.0;
      positions[i * 3 + 2] = Math.sin(a) * r;
      speeds[i] = 0.4 + rand() * 0.9;
    }
    return { positions, speeds };
  }, []);

  // Orange lanyard curve
  const lanyardGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.07, 1.38, 0),
      new THREE.Vector3(-0.34, 2.35, -0.05),
      new THREE.Vector3(-0.22, 3.25, -0.08),
      new THREE.Vector3(0.22, 3.25, -0.08),
      new THREE.Vector3(0.34, 2.35, -0.05),
      new THREE.Vector3(0.07, 1.38, 0),
    ]);
    return new THREE.TubeGeometry(curve, 48, 0.038, 12, false);
  }, []);
  useEffect(() => {
    return () => lanyardGeo.dispose();
  }, [lanyardGeo]);

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta);
    elapsedRef.current += reducedMotion ? 1.5 : dt;
    const t = elapsedRef.current;

    // Choreography timeline (0 -> 3.4s)
    // 0.0 - 0.6s: Box moves forward
    const boxApproach = Math.min(1, t / 0.65);
    const smoothApproach = 1 - Math.pow(1 - boxApproach, 3);

    // 0.45 - 1.15s: Ribbon loosens
    const ribbonT = Math.max(0, Math.min(1, (t - 0.45) / 0.7));

    // 0.85 - 1.7s: Lid opens
    const lidT = Math.max(0, Math.min(1, (t - 0.85) / 0.85));
    const smoothLid = 1 - Math.pow(1 - lidT, 3);

    // 1.35 - 2.65s: Card rises from box and rotates toward camera
    const cardT = Math.max(0, Math.min(1, (t - 1.35) / 1.25));
    const smoothCard = 1 - Math.pow(1 - cardT, 3);

    // 2.0 - 3.1s: Camera moves closer to frame the complete ID card
    const camT = Math.max(0, Math.min(1, (t - 1.8) / 1.1));
    const smoothCam = 1 - Math.pow(1 - camT, 3);

    if (boxGroupRef.current) {
      boxGroupRef.current.position.z = THREE.MathUtils.lerp(-2.2, 0, smoothApproach);
      boxGroupRef.current.position.y = THREE.MathUtils.lerp(-0.9, -1.35, smoothCard);
    }

    if (ribbonGroupRef.current) {
      const s = 1 + ribbonT * 0.25;
      ribbonGroupRef.current.scale.set(s, s, s);
      ribbonGroupRef.current.position.y = ribbonT * 0.35;
      ribbonGroupRef.current.visible = ribbonT < 0.98;
    }

    if (lidGroupRef.current) {
      // Hinge open backward & slightly lift
      lidGroupRef.current.position.y = 0.65 + smoothLid * 0.35;
      lidGroupRef.current.position.z = -smoothLid * 0.75;
      lidGroupRef.current.rotation.x = -smoothLid * 1.45;
    }

    if (emeraldLightRef.current) {
      emeraldLightRef.current.intensity = smoothLid * 8.5;
    }

    if (cardAssemblyRef.current) {
      cardAssemblyRef.current.visible = cardT > 0.02;
      const hoverY = reducedMotion ? 0 : Math.sin(t * 1.8) * 0.04;
      cardAssemblyRef.current.position.y = THREE.MathUtils.lerp(-0.95, 0.25, smoothCard) + hoverY;
      cardAssemblyRef.current.position.z = THREE.MathUtils.lerp(-0.1, 0.75, smoothCard);
      const introSpin = (1 - smoothCard) * Math.PI * 1.15;
      const targetFlip = (isFlipped ? Math.PI : 0) + introSpin;
      currentFlipAngle.current += (targetFlip - currentFlipAngle.current) * Math.min(1, dt * 8);
      if (cardFlipRef.current) {
        cardFlipRef.current.rotation.y = currentFlipAngle.current;
      }
    }

    // Camera zoom closer
    const targetCamZ = THREE.MathUtils.lerp(6.4, 4.35, smoothCam);
    const targetCamY = THREE.MathUtils.lerp(1.2, 0.45, smoothCam);
    camera.position.set(0, targetCamY, targetCamZ);
    camera.lookAt(0, THREE.MathUtils.lerp(-0.2, 0.28, smoothCam), 0.3);

    // Rising emerald particles
    if (particlesRef.current && !reducedMotion) {
      const pos = particlesRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < pos.length / 3; i++) {
        pos[i * 3 + 1] += particleData.speeds[i] * dt * (0.4 + smoothLid * 1.4);
        if (pos[i * 3 + 1] > 2.4) {
          pos[i * 3 + 1] = -1.0;
        }
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  const activeFrontTex = (frontTexUrl && loadedFront?.url === frontTexUrl) ? loadedFront.tex : defaultFrontTex;
  const activeBackTex = (backTexUrl && loadedBack?.url === backTexUrl) ? loadedBack.tex : defaultBackTex;

  return (
    <group>
      <ambientLight intensity={0.65} color="#cbd5e1" />
      <directionalLight position={[4, 6, 6]} intensity={2.2} color="#ffffff" castShadow />
      <directionalLight position={[-4, 2, -3]} intensity={1.1} color="#10b981" />

      {/* Gift Box Assembly */}
      <group ref={boxGroupRef} position={[0, -0.9, -2.2]}>
        {/* Box Lower Base */}
        <mesh position={[0, 0, 0]} receiveShadow castShadow>
          <boxGeometry args={[2.1, 1.35, 2.1]} />
          <meshStandardMaterial color="#090c12" metalness={0.55} roughness={0.35} />
        </mesh>

        {/* Emerald Base Inlay Rim */}
        <mesh position={[0, 0.66, 0]}>
          <boxGeometry args={[2.14, 0.06, 2.14]} />
          <meshStandardMaterial color="#10b981" metalness={0.9} roughness={0.18} emissive="#059669" emissiveIntensity={0.4} />
        </mesh>

        {/* Emerging Emerald Light */}
        <pointLight ref={emeraldLightRef} position={[0, 0.55, 0]} color="#10b981" intensity={0} distance={7} />

        {/* Inner Emerald Core Glow */}
        <mesh position={[0, 0.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.85, 1.85]} />
          <meshBasicMaterial color="#10b981" transparent opacity={0.45} />
        </mesh>

        {/* Hinged Lid */}
        <group ref={lidGroupRef} position={[0, 0.65, 0]}>
          <mesh position={[0, 0.14, 0]} castShadow>
            <boxGeometry args={[2.24, 0.34, 2.24]} />
            <meshStandardMaterial color="#0f141e" metalness={0.68} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <boxGeometry args={[2.27, 0.36, 0.28]} />
            <meshStandardMaterial color="#10b981" metalness={0.92} roughness={0.16} />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <boxGeometry args={[0.28, 0.36, 2.27]} />
            <meshStandardMaterial color="#10b981" metalness={0.92} roughness={0.16} />
          </mesh>
        </group>

        {/* Loosening Ribbon Bow */}
        <group ref={ribbonGroupRef} position={[0, 0.95, 0]}>
          <mesh position={[-0.32, 0.14, 0]} rotation={[0.2, 0, 0.45]}>
            <torusGeometry args={[0.26, 0.07, 12, 24]} />
            <meshStandardMaterial color="#34d399" metalness={0.95} roughness={0.15} />
          </mesh>
          <mesh position={[0.32, 0.14, 0]} rotation={[0.2, 0, -0.45]}>
            <torusGeometry args={[0.26, 0.07, 12, 24]} />
            <meshStandardMaterial color="#34d399" metalness={0.95} roughness={0.15} />
          </mesh>
        </group>
      </group>

      {/* Rising Emerald Particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particleData.positions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.06} color="#34d399" transparent opacity={0.78} />
      </points>

      {/* Rising Physical ID Card + Orange Lanyard + Metallic Clip */}
      <group ref={cardAssemblyRef} position={[0, -0.95, -0.1]} visible={false}>
        <group
          ref={cardFlipRef}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFlip();
          }}
        >
          {/* Matte Black Extruded Rounded Card Body */}
          <mesh geometry={cardGeo} castShadow receiveShadow>
            <meshStandardMaterial color="#0b0e14" metalness={0.5} roughness={0.42} />
          </mesh>

          {/* Dark Metallic Edge Bezel */}
          <mesh position={[0, 0, 0]} scale={[1.01, 1.008, 0.7]}>
            <primitive object={cardGeo} attach="geometry" />
            <meshStandardMaterial color="#334155" metalness={0.92} roughness={0.22} />
          </mesh>

          {/* Front Face Artwork */}
          <mesh position={[0, 0, 0.039]}>
            <planeGeometry args={[1.48, 2.24]} />
            <meshStandardMaterial map={activeFrontTex} roughness={0.45} metalness={0.15} />
          </mesh>

          {/* Reverse Face Artwork (Rotated 180° around Y) */}
          <mesh position={[0, 0, -0.039]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.48, 2.24]} />
            <meshStandardMaterial map={activeBackTex} roughness={0.45} metalness={0.15} />
          </mesh>

          {/* Realistic Metallic Attachment Clip */}
          <group position={[0, 1.24, 0]}>
            {/* Slot bridge */}
            <mesh position={[0, -0.04, 0]}>
              <boxGeometry args={[0.24, 0.14, 0.09]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.95} roughness={0.18} />
            </mesh>
            {/* Swivel Ring */}
            <mesh position={[0, 0.09, 0]} rotation={[0, 0, 0]}>
              <torusGeometry args={[0.075, 0.02, 12, 24]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.96} roughness={0.14} />
            </mesh>
            {/* Orange Lanyard Strap connected to clip */}
            <mesh geometry={lanyardGeo}>
              <meshStandardMaterial color="#f97316" roughness={0.55} metalness={0.1} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

export function GiftBoxAndIDCard3D({
  visitorName,
  frontTextureUrl = null,
  backTextureUrl = null,
  onLaunchJourney,
  reducedMotion = false,
}: GiftBoxAndIDCard3DProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);

  const displayVisitor = (visitorName && visitorName.trim()) ? visitorName.trim() : 'SPACE EXPLORER';

  const handleOpenBox = () => {
    soundEngine.playConfirm();
    setIsFlipped(false);
    setIsOpen(true);
  };

  const handleToggleFlip = () => {
    soundEngine.playClick();
    setIsFlipped((prev) => !prev);
  };

  const handleLaunchClick = () => {
    soundEngine.playConfirm();
    setIsOpen(false);
    onLaunchJourney();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [isOpen]);

  return (
    <>
      {/* 1. UPPER-LEFT CORNER FLOATING 3D GIFT BOX TRIGGER */}
      <div className="fixed top-16 sm:top-20 left-3 sm:left-6 z-[45] pointer-events-auto">
        <button
          type="button"
          onClick={handleOpenBox}
          className="group relative flex items-center gap-3 p-2 sm:p-2.5 pr-4 rounded-2xl border border-emerald-500/40 bg-[#070b12]/90 hover:bg-[#0b121e] backdrop-blur-xl shadow-[0_12px_35px_rgba(0,0,0,0.75),0_0_25px_rgba(16,185,129,0.2)] hover:border-emerald-400 transition-all duration-300 cursor-pointer"
          aria-label="Open personalized visitor ID gift box"
        >
          {/* Mini 3D Gift Box Viewport */}
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden bg-[#04060a] border border-white/10 shrink-0">
            <WebGLErrorBoundary
              fallback={
                <div className="w-full h-full flex items-center justify-center text-emerald-400">
                  <Gift className="w-6 h-6 animate-bounce" />
                </div>
              }
            >
              <Canvas camera={{ position: [0, 0.85, 2.6], fov: 40 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
                <ambientLight intensity={0.75} />
                <directionalLight position={[3, 4, 3]} intensity={2.0} color="#ffffff" />
                <pointLight position={[-2, 1, 2]} intensity={1.4} color="#10b981" />
                <MiniGiftBoxMesh reducedMotion={reducedMotion} />
              </Canvas>
            </WebGLErrorBoundary>
          </div>

          <div className="flex flex-col text-left">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-widest text-emerald-400 uppercase">
              <Sparkles className="w-3 h-3 animate-pulse" />
              A SURPRISE FOR YOU
            </span>
            <span className="font-display text-xs sm:text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
              VISITOR PASS &bull; OPEN
            </span>
            <span className="font-mono text-[9px] text-slate-400 truncate max-w-[140px]">
              {displayVisitor.toUpperCase()}
            </span>
          </div>
        </button>
      </div>

      {/* 2. EXPANDED INTERACTIVE UNBOXING & ID CARD PRESENTATION STAGE */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 backdrop-blur-xl p-4 sm:p-6 pointer-events-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Personalized Visitor ID Card Unboxing"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="relative w-full max-w-3xl rounded-3xl border border-emerald-500/35 bg-[#060910]/95 shadow-[0_30px_90px_rgba(0,0,0,0.95),0_0_60px_rgba(16,185,129,0.2)] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-white/10 bg-[#080c14]">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <div>
                  <div className="font-mono text-[10px] text-emerald-400 tracking-widest uppercase">
                    BADAL&apos;S WORLD 2.0 // PORTFOLIO VISITORS EDITION
                  </div>
                  <div className="font-display text-sm sm:text-base font-bold text-white">
                    VISITOR PASS &bull; {displayVisitor.toUpperCase()}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-xl border border-white/15 bg-white/[0.04] text-slate-300 hover:text-white hover:border-white/35 transition-colors cursor-pointer"
                aria-label="Close visitor card"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 3D Unboxing & ID Card Canvas */}
            <div className="relative h-[420px] sm:h-[490px] w-full bg-gradient-to-b from-[#04070d] via-[#070e18] to-[#04060a]">
              <WebGLErrorBoundary
                fallback={
                  /* Non-WebGL CSS 3D Fallback Card */
                  <div className="w-full h-full flex flex-col items-center justify-center p-6">
                    <div
                      onClick={handleToggleFlip}
                      className="w-64 h-96 rounded-2xl border border-emerald-500/40 bg-[#0a0d14] p-5 flex flex-col justify-between text-center cursor-pointer shadow-2xl"
                    >
                      {!isFlipped ? (
                        <>
                          <div className="w-16 h-2 rounded-full bg-orange-500 mx-auto" />
                          <div>
                            <div className="font-mono text-xs text-slate-300">WELCOME TO</div>
                            <div className="font-display text-3xl font-black text-white mt-1">BADAL&apos;S</div>
                            <div className="font-display text-3xl font-black text-emerald-400">WORLD</div>
                            <div className="font-mono text-[10px] text-amber-400 mt-3 tracking-wider">
                              PORTFOLIO VISITORS EDITION
                            </div>
                          </div>
                          <div className="p-3 rounded-xl border border-emerald-500/30 bg-white/[0.03] text-left">
                            <div className="font-mono text-[10px] text-slate-400">VISITOR......</div>
                            <div className="font-display text-base font-bold text-white truncate">
                              {displayVisitor.toUpperCase()}
                            </div>
                          </div>
                          <div className="font-mono text-[10px] text-slate-300">
                            BADALSAHU200NS-PNG-GITHUB.IO
                          </div>
                        </>
                      ) : (
                        <div className="my-auto space-y-3">
                          <div className="font-mono text-xs text-emerald-400">CONFIGURABLE REVERSE</div>
                          <div className="font-display text-lg font-bold text-white">
                            {displayVisitor.toUpperCase()}
                          </div>
                          <p className="font-mono text-[11px] text-slate-400">
                            Click to return to front face
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                }
              >
                <Canvas
                  shadows
                  camera={{ position: [0, 1.2, 6.4], fov: 44 }}
                  dpr={[1, 1.75]}
                  gl={{ antialias: true, powerPreference: 'high-performance' }}
                >
                  <GiftUnboxAndCardStage
                    displayVisitor={displayVisitor}
                    frontTexUrl={frontTextureUrl}
                    backTexUrl={backTextureUrl}
                    isFlipped={isFlipped}
                    onToggleFlip={handleToggleFlip}
                    reducedMotion={reducedMotion}
                  />
                </Canvas>
              </WebGLErrorBoundary>

              {/* Helper Pill */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/70 border border-white/10 font-mono text-[10px] text-slate-300 pointer-events-none whitespace-nowrap">
                CLICK CARD TO FLIP ({isFlipped ? 'REVERSE' : 'FRONT'})
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 sm:px-6 py-4 border-t border-white/10 bg-[#080c14]">
              <button
                type="button"
                onClick={handleToggleFlip}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-white/20 bg-white/[0.04] hover:border-emerald-400/60 text-slate-200 hover:text-white font-mono text-xs tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <RotateCw className="w-4 h-4 text-emerald-400" />
                <span>{isFlipped ? 'SHOW FRONT CARD' : 'FLIP TO REVERSE'}</span>
              </button>

              <button
                type="button"
                onClick={handleLaunchClick}
                className="w-full sm:w-auto px-7 py-3 rounded-xl bg-gradient-to-r from-emerald-500 via-lime-400 to-emerald-400 hover:from-emerald-400 hover:to-lime-300 text-slate-950 font-mono text-xs sm:text-sm font-black tracking-widest uppercase shadow-[0_0_30px_rgba(16,185,129,0.45)] flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Rocket className="w-4 h-4" />
                <span>LAUNCH MY JOURNEY</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default GiftBoxAndIDCard3D;
