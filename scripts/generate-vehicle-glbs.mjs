/**
 * Generates 9 bespoke, multi-part, PBR-shaded, animated GLB 3D vehicle assets
 * into public/models/vehicles/ for BADAL // 001 Transportation System.
 *
 * Run via: node scripts/generate-vehicle-glbs.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// Minimal FileReader polyfill for Node binary GLTFExporter
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class NodeFileReader {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buf) => {
        this.result = buf;
        if (typeof this.onloadend === 'function') {
          this.onloadend({ target: this });
        }
      });
    }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((buf) => {
        const b64 = Buffer.from(buf).toString('base64');
        this.result = `data:${blob.type || 'application/octet-stream'};base64,${b64}`;
        if (typeof this.onloadend === 'function') {
          this.onloadend({ target: this });
        }
      });
    }
  };
}

const OUT_DIR = path.resolve(process.cwd(), 'public/models/vehicles');
fs.mkdirSync(OUT_DIR, { recursive: true });

function mat(color, metalness = 0.7, roughness = 0.25, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness,
    roughness,
    ...extra,
  });
}

function emissiveMat(color, emissiveIntensity = 1.6, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity,
    metalness: 0.3,
    roughness: 0.2,
    ...extra,
  });
}

function glassMat(color = 0x38bdf8, opacity = 0.42) {
  return new THREE.MeshPhysicalMaterial({
    color,
    transparent: true,
    opacity,
    roughness: 0.08,
    metalness: 0.15,
    transmission: 0.6,
    ior: 1.45,
  });
}

function addBox(parent, w, h, d, material, pos = [0, 0, 0], rot = [0, 0, 0], name = '') {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(...pos);
  m.rotation.set(...rot);
  if (name) m.name = name;
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function addCyl(parent, rt, rb, h, seg, material, pos = [0, 0, 0], rot = [0, 0, 0], name = '') {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
  m.position.set(...pos);
  m.rotation.set(...rot);
  if (name) m.name = name;
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function addCone(parent, r, h, seg, material, pos = [0, 0, 0], rot = [0, 0, 0], name = '') {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), material);
  m.position.set(...pos);
  m.rotation.set(...rot);
  if (name) m.name = name;
  m.castShadow = true;
  parent.add(m);
  return m;
}

function addSphere(parent, r, ws, hs, material, pos = [0, 0, 0], scale = [1, 1, 1], name = '') {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), material);
  m.position.set(...pos);
  m.scale.set(...scale);
  if (name) m.name = name;
  m.castShadow = true;
  parent.add(m);
  return m;
}

function addTorus(parent, r, tube, rs, ts, material, pos = [0, 0, 0], rot = [0, 0, 0], name = '') {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, rs, ts), material);
  m.position.set(...pos);
  m.rotation.set(...rot);
  if (name) m.name = name;
  parent.add(m);
  return m;
}

function spinTrack(nodeName, axis = 'y', duration = 1.0, dir = 1) {
  const q0 = new THREE.Quaternion();
  const q1 = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(axis === 'x' ? 1 : 0, axis === 'y' ? 1 : 0, axis === 'z' ? 1 : 0),
    dir * Math.PI * 0.666
  );
  const q2 = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(axis === 'x' ? 1 : 0, axis === 'y' ? 1 : 0, axis === 'z' ? 1 : 0),
    dir * Math.PI * 1.333
  );
  const q3 = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(axis === 'x' ? 1 : 0, axis === 'y' ? 1 : 0, axis === 'z' ? 1 : 0),
    dir * Math.PI * 2
  );
  return new THREE.QuaternionKeyframeTrack(
    `${nodeName}.quaternion`,
    [0, duration * 0.333, duration * 0.666, duration],
    [
      q0.x, q0.y, q0.z, q0.w,
      q1.x, q1.y, q1.z, q1.w,
      q2.x, q2.y, q2.z, q2.w,
      q3.x, q3.y, q3.z, q3.w,
    ]
  );
}

function pulseScaleTrack(nodeName, duration = 1.0, minS = 0.85, maxS = 1.25) {
  return new THREE.VectorKeyframeTrack(
    `${nodeName}.scale`,
    [0, duration * 0.5, duration],
    [minS, minS, minS, maxS, maxS, maxS, minS, minS, minS]
  );
}

function hoverTrack(nodeName, baseY = 0, amp = 0.08, duration = 2.0) {
  return new THREE.VectorKeyframeTrack(
    `${nodeName}.position`,
    [0, duration * 0.5, duration],
    [0, baseY - amp, 0, 0, baseY + amp, 0, 0, baseY - amp, 0]
  );
}

// 1. HOVERCRAFT (Destination 01 — Profile)
function buildHovercraft() {
  const root = new THREE.Group();
  root.name = 'hovercraft_root';

  const body = new THREE.Group();
  body.name = 'hover_body';
  root.add(body);

  const hullMat = mat(0xe2e8f0, 0.88, 0.18);
  const darkMat = mat(0x0f172a, 0.85, 0.28);
  const cyanGlow = emissiveMat(0x00e5ff, 2.0);
  const emeraldGlow = emissiveMat(0x10b981, 1.8);
  const canopy = glassMat(0x22d3ee, 0.45);

  // Main deck + sculpted nose
  addBox(body, 1.65, 0.36, 3.2, hullMat, [0, 0.18, 0]);
  addCone(body, 0.82, 1.35, 4, darkMat, [0, 0.14, -2.0], [-Math.PI / 2, Math.PI / 4, 0]);
  addBox(body, 1.55, 0.08, 0.45, darkMat, [0, 0.02, -2.2]);

  // Air-cushion skirt
  addBox(body, 1.95, 0.18, 3.55, darkMat, [0, -0.02, -0.05]);
  addBox(body, 2.0, 0.04, 3.4, cyanGlow, [0, -0.1, -0.05], [0, 0, 0], 'skirt_glow');

  // Side intake pontoons
  [-0.92, 0.92].forEach((x) => {
    addBox(body, 0.3, 0.32, 2.6, darkMat, [x, 0.18, 0.1]);
    addBox(body, 0.04, 0.08, 2.3, cyanGlow, [x > 0 ? x + 0.15 : x - 0.15, 0.18, 0.1]);
  });

  // Panoramic canopy & articulated boarding wings/doors
  addBox(body, 1.15, 0.38, 1.85, canopy, [0, 0.5, -0.25], [0, 0, 0], 'canopy_glass');
  const doorL = new THREE.Group();
  doorL.name = 'boarding_door_l';
  doorL.position.set(-0.62, 0.42, -0.25);
  addBox(doorL, 0.06, 0.32, 1.1, cyanGlow, [0, 0, 0]);
  body.add(doorL);

  const doorR = new THREE.Group();
  doorR.name = 'boarding_door_r';
  doorR.position.set(0.62, 0.42, -0.25);
  addBox(doorR, 0.06, 0.32, 1.1, cyanGlow, [0, 0, 0]);
  body.add(doorR);

  // Cockpit seats + dash
  addBox(body, 0.4, 0.32, 0.38, darkMat, [0, 0.32, -0.15]);
  addBox(body, 0.78, 0.12, 0.14, emeraldGlow, [0, 0.42, -0.88]);

  // Headlights
  [-0.52, -0.24, 0.24, 0.52].forEach((x) => {
    addBox(body, 0.16, 0.06, 0.06, cyanGlow, [x, 0.14, -2.35]);
  });

  // Rear vectoring turbines
  [-0.5, 0.5].forEach((x, idx) => {
    const tName = idx === 0 ? 'turbine_l' : 'turbine_r';
    addCyl(body, 0.24, 0.28, 0.55, 16, darkMat, [x, 0.22, 1.72], [Math.PI / 2, 0, 0]);
    const fan = new THREE.Group();
    fan.name = tName;
    fan.position.set(x, 0.22, 1.72);
    for (let b = 0; b < 4; b++) {
      addBox(fan, 0.38, 0.04, 0.05, hullMat, [0, 0, 0], [0, 0, (b * Math.PI) / 4]);
    }
    body.add(fan);
    addCone(body, 0.18, 0.9, 12, cyanGlow, [x, 0.22, 2.3], [Math.PI / 2, 0, 0], `plume_${idx}`);
  });

  // Undercarriage repulsor rings
  const repPositions = [
    [-0.58, -0.12, -1.0],
    [0.58, -0.12, -1.0],
    [-0.58, -0.12, 1.0],
    [0.58, -0.12, 1.0],
  ];
  const repNames = ['repulsor_fl', 'repulsor_fr', 'repulsor_rl', 'repulsor_rr'];
  repPositions.forEach((pos, idx) => {
    const rep = new THREE.Group();
    rep.name = repNames[idx];
    rep.position.set(...pos);
    addTorus(rep, 0.24, 0.04, 10, 20, cyanGlow, [0, 0, 0], [Math.PI / 2, 0, 0]);
    addBox(rep, 0.38, 0.02, 0.05, hullMat);
    body.add(rep);
  });

  const clip = new THREE.AnimationClip('HovercraftCycle', 2.0, [
    hoverTrack('hover_body', 0.15, 0.06, 2.0),
    spinTrack('turbine_l', 'z', 0.5, 1),
    spinTrack('turbine_r', 'z', 0.5, -1),
    spinTrack('repulsor_fl', 'y', 1.0, 1),
    spinTrack('repulsor_fr', 'y', 1.0, -1),
    spinTrack('repulsor_rl', 'y', 1.0, -1),
    spinTrack('repulsor_rr', 'y', 1.0, 1),
  ]);

  return { root, animations: [clip] };
}

// 2. PASSENGER DRONE (Destination 02 — Current Internships)
function buildDrone() {
  const root = new THREE.Group();
  root.name = 'drone_root';

  const bodyMat = mat(0xf8fafc, 0.8, 0.2);
  const carbonMat = mat(0x1e293b, 0.85, 0.3);
  const cyanGlow = emissiveMat(0x06b6d4, 2.0);
  const greenGlow = emissiveMat(0x10b981, 2.0);
  const redGlow = emissiveMat(0xef4444, 2.0);
  const canopy = glassMat(0x38bdf8, 0.45);

  // Passenger air-taxi cabin pod
  addBox(root, 1.1, 0.62, 1.9, bodyMat, [0, 0.28, 0]);
  addSphere(root, 0.56, 20, 16, canopy, [0, 0.45, -0.2], [1.0, 0.72, 1.45]);
  addBox(root, 0.45, 0.35, 0.4, carbonMat, [0, 0.28, -0.05]); // Interior seat

  // Cabin boarding door
  const cabinDoor = new THREE.Group();
  cabinDoor.name = 'cabin_door';
  cabinDoor.position.set(0.56, 0.32, -0.05);
  addBox(cabinDoor, 0.05, 0.5, 0.8, canopy, [0, 0, 0]);
  root.add(cabinDoor);

  // Landing skids
  [-0.55, 0.55].forEach((x) => {
    addCyl(root, 0.035, 0.035, 1.8, 8, carbonMat, [x, -0.15, 0], [Math.PI / 2, 0, 0]);
    addCyl(root, 0.03, 0.03, 0.32, 8, carbonMat, [x, 0.0, -0.5]);
    addCyl(root, 0.03, 0.03, 0.32, 8, carbonMat, [x, 0.0, 0.5]);
  });

  // Camera gimbal under nose
  const gimbal = new THREE.Group();
  gimbal.name = 'gimbal_cam';
  gimbal.position.set(0, -0.05, -0.95);
  addSphere(gimbal, 0.14, 12, 12, carbonMat);
  addCyl(gimbal, 0.06, 0.06, 0.12, 12, cyanGlow, [0, 0, -0.1], [Math.PI / 2, 0, 0]);
  root.add(gimbal);

  // 4 Quadcopter arms + rotors
  const arms = [
    { name: 'rotor_fl', pos: [-1.25, 0.48, -1.1], armPos: [-0.72, 0.38, -0.62], armRot: [0, -Math.PI / 4, 0], light: redGlow },
    { name: 'rotor_fr', pos: [1.25, 0.48, -1.1], armPos: [0.72, 0.38, -0.62], armRot: [0, Math.PI / 4, 0], light: greenGlow },
    { name: 'rotor_rl', pos: [-1.25, 0.48, 1.1], armPos: [-0.72, 0.38, 0.62], armRot: [0, Math.PI / 4, 0], light: redGlow },
    { name: 'rotor_rr', pos: [1.25, 0.48, 1.1], armPos: [0.72, 0.38, 0.62], armRot: [0, -Math.PI / 4, 0], light: greenGlow },
  ];

  arms.forEach((a) => {
    addBox(root, 0.12, 0.08, 1.45, carbonMat, a.armPos, a.armRot);
    addCyl(root, 0.13, 0.15, 0.2, 12, carbonMat, [a.pos[0], a.pos[1] - 0.1, a.pos[2]]);
    addTorus(root, 0.58, 0.03, 8, 24, cyanGlow, [a.pos[0], a.pos[1] - 0.02, a.pos[2]], [Math.PI / 2, 0, 0]);
    addSphere(root, 0.06, 8, 8, a.light, [a.pos[0], a.pos[1] - 0.22, a.pos[2]]);

    const rotor = new THREE.Group();
    rotor.name = a.name;
    rotor.position.set(...a.pos);
    addBox(rotor, 1.05, 0.02, 0.08, bodyMat);
    addBox(rotor, 0.08, 0.02, 1.05, bodyMat);
    addCyl(rotor, 0.06, 0.06, 0.08, 10, cyanGlow);
    root.add(rotor);
  });

  const clip = new THREE.AnimationClip('DroneFlightCycle', 0.4, [
    spinTrack('rotor_fl', 'y', 0.4, 1),
    spinTrack('rotor_fr', 'y', 0.4, -1),
    spinTrack('rotor_rl', 'y', 0.4, -1),
    spinTrack('rotor_rr', 'y', 0.4, 1),
  ]);

  return { root, animations: [clip] };
}

// 3. HIGH-SPEED MAGLEV TRAIN (Destination 03 — Professional Experience)
function buildMaglevTrain() {
  const root = new THREE.Group();
  root.name = 'train_root';

  const whiteHull = mat(0xf1f5f9, 0.78, 0.18);
  const darkMetal = mat(0x0f172a, 0.88, 0.25);
  const blueGlow = emissiveMat(0x3b82f6, 2.0);
  const emeraldGlow = emissiveMat(0x10b981, 1.8);
  const glass = glassMat(0x0ea5e9, 0.55);

  // Main bullet carriage
  addBox(root, 1.45, 1.1, 4.6, whiteHull, [0, 0.65, 0.2]);
  // Streamlined aerodynamic nose cone
  addCone(root, 0.75, 1.9, 6, whiteHull, [0, 0.55, -2.95], [-Math.PI / 2, 0, 0]);
  // Cockpit windshield
  addBox(root, 1.1, 0.36, 0.8, glass, [0, 0.92, -2.15], [0.35, 0, 0]);

  // Racing accent stripes along sides
  [-0.74, 0.74].forEach((x) => {
    addBox(root, 0.03, 0.12, 4.5, blueGlow, [x, 0.5, 0.2]);
    // Panoramic passenger windows
    for (let z = -1.5; z <= 1.8; z += 0.75) {
      addBox(root, 0.04, 0.34, 0.55, glass, [x, 0.82, z]);
    }
  });

  // Articulated sliding passenger doors
  const doorL = new THREE.Group();
  doorL.name = 'door_left';
  doorL.position.set(-0.75, 0.62, -0.4);
  addBox(doorL, 0.05, 0.85, 0.7, darkMetal);
  addBox(doorL, 0.06, 0.4, 0.45, glass, [0, 0.12, 0]);
  root.add(doorL);

  const doorR = new THREE.Group();
  doorR.name = 'door_right';
  doorR.position.set(0.75, 0.62, -0.4);
  addBox(doorR, 0.05, 0.85, 0.7, darkMetal);
  addBox(doorR, 0.06, 0.4, 0.45, glass, [0, 0.12, 0]);
  root.add(doorR);

  // Dual high-beam headlights
  [-0.4, 0.4].forEach((x) => {
    addBox(root, 0.22, 0.1, 0.1, emissiveMat(0xffffff, 3.0), [x, 0.36, -3.15]);
  });

  // Maglev undercarriage levitation pads
  const magGlow = new THREE.Group();
  magGlow.name = 'mag_rail_glow';
  addBox(magGlow, 1.25, 0.18, 4.4, darkMetal, [0, 0.08, 0.2]);
  addBox(magGlow, 1.32, 0.05, 4.3, emeraldGlow, [0, 0.0, 0.2]);
  root.add(magGlow);

  // Roof aerodynamic pod & pantograph
  const panto = new THREE.Group();
  panto.name = 'pantograph';
  panto.position.set(0, 1.25, 0.8);
  addBox(panto, 0.7, 0.1, 1.4, darkMetal);
  addBox(panto, 0.55, 0.04, 0.08, blueGlow, [0, 0.18, 0]);
  root.add(panto);

  const clip = new THREE.AnimationClip('MaglevPulseCycle', 1.6, [
    hoverTrack('mag_rail_glow', 0.0, 0.02, 1.6),
  ]);

  return { root, animations: [clip] };
}

// 4. SPACECRAFT (Destination 04 — Featured Projects)
function buildSpacecraft() {
  const root = new THREE.Group();
  root.name = 'spacecraft_root';

  const hull = mat(0xe2e8f0, 0.85, 0.2);
  const darkCarbon = mat(0x0f172a, 0.9, 0.28);
  const purpleGlow = emissiveMat(0xa855f7, 2.2);
  const cyanGlow = emissiveMat(0x00e5ff, 2.2);
  const glass = glassMat(0x00e5ff, 0.45);

  // Sleek starfighter fuselage
  addCyl(root, 0.28, 0.82, 3.6, 8, hull, [0, 0.22, -0.3], [Math.PI / 2, 0, 0]);
  addCone(root, 0.28, 1.2, 8, darkCarbon, [0, 0.22, -2.7], [-Math.PI / 2, 0, 0]);

  // Articulated cockpit hatch
  const canopyHatch = new THREE.Group();
  canopyHatch.name = 'canopy_hatch';
  canopyHatch.position.set(0, 0.56, -0.85);
  addBox(canopyHatch, 0.65, 0.3, 1.25, glass, [0, 0.06, 0.35]);
  addBox(canopyHatch, 0.68, 0.06, 1.28, darkCarbon, [0, -0.06, 0.35]);
  root.add(canopyHatch);

  // Interior pilot seat & holographic HUD
  addBox(root, 0.36, 0.28, 0.34, darkCarbon, [0, 0.3, -0.45]);
  addBox(root, 0.46, 0.12, 0.08, cyanGlow, [0, 0.44, -0.95]);

  // Swept delta wings & winglets
  addBox(root, 3.8, 0.08, 1.5, hull, [0, 0.18, 0.35]);
  addBox(root, 3.6, 0.04, 0.14, purpleGlow, [0, 0.23, -0.3]);
  [-1.9, 1.9].forEach((x, idx) => {
    const wt = new THREE.Group();
    wt.name = idx === 0 ? 'wingtip_l' : 'wingtip_r';
    wt.position.set(x, 0.38, 0.5);
    addBox(wt, 0.08, 0.55, 0.9, darkCarbon);
    addSphere(wt, 0.06, 8, 8, idx === 0 ? purpleGlow : cyanGlow, [0, 0.28, 0]);
    root.add(wt);
  });

  // Twin fusion engine bells + pulsing thrusters
  [-0.45, 0.45].forEach((x, idx) => {
    addCyl(root, 0.22, 0.28, 0.7, 14, darkCarbon, [x, 0.22, 1.65], [Math.PI / 2, 0, 0]);
    const thr = new THREE.Group();
    thr.name = idx === 0 ? 'thruster_l' : 'thruster_r';
    thr.position.set(x, 0.22, 2.05);
    addCone(thr, 0.2, 1.1, 14, cyanGlow, [0, 0, 0.55], [Math.PI / 2, 0, 0]);
    addCone(thr, 0.11, 0.7, 12, purpleGlow, [0, 0, 0.35], [Math.PI / 2, 0, 0]);
    root.add(thr);
  });

  const clip = new THREE.AnimationClip('SpacecraftEngineCycle', 1.0, [
    pulseScaleTrack('thruster_l', 1.0, 0.9, 1.25),
    pulseScaleTrack('thruster_r', 1.0, 0.9, 1.25),
  ]);

  return { root, animations: [clip] };
}

// 5. EXPLORATION SUBMARINE (Destination 05 — Education & Credentials)
function buildSubmarine() {
  const root = new THREE.Group();
  root.name = 'submarine_root';

  const hullMat = mat(0xf59e0b, 0.65, 0.25); // Deep-sea research yellow/amber titanium
  const darkMetal = mat(0x0f172a, 0.88, 0.28);
  const cyanGlow = emissiveMat(0x38bdf8, 2.0);
  const domeGlass = glassMat(0x7dd3fc, 0.42);

  // Main cylindrical pressure hull
  addCyl(root, 0.72, 0.72, 3.0, 20, hullMat, [0, 0.25, 0.25], [Math.PI / 2, 0, 0]);
  // Forward acrylic observation dome cockpit
  addSphere(root, 0.72, 20, 16, domeGlass, [0, 0.25, -1.25], [1, 1, 1.1]);
  // Interior pilot seat inside dome
  addBox(root, 0.38, 0.32, 0.36, darkMetal, [0, 0.15, -1.0]);
  addBox(root, 0.5, 0.12, 0.08, cyanGlow, [0, 0.28, -1.45]);

  // Tail cone
  addCone(root, 0.72, 1.1, 20, darkMetal, [0, 0.25, 2.25], [Math.PI / 2, 0, 0]);

  // Dorsal conning tower + hatch + periscope
  addBox(root, 0.48, 0.55, 1.0, hullMat, [0, 1.05, 0.1]);
  const hatch = new THREE.Group();
  hatch.name = 'hatch_top';
  hatch.position.set(0, 1.35, 0.1);
  addCyl(hatch, 0.22, 0.22, 0.08, 14, darkMetal);
  root.add(hatch);

  const periscope = new THREE.Group();
  periscope.name = 'periscope';
  periscope.position.set(0, 1.4, -0.15);
  addCyl(periscope, 0.04, 0.04, 0.55, 10, darkMetal, [0, 0.25, 0]);
  addBox(periscope, 0.08, 0.08, 0.18, cyanGlow, [0, 0.5, -0.06]);
  root.add(periscope);

  // Dive planes
  const diveL = new THREE.Group();
  diveL.name = 'dive_plane_l';
  diveL.position.set(-0.78, 0.25, -0.2);
  addBox(diveL, 0.65, 0.06, 0.42, darkMetal, [-0.25, 0, 0]);
  root.add(diveL);

  const diveR = new THREE.Group();
  diveR.name = 'dive_plane_r';
  diveR.position.set(0.78, 0.25, -0.2);
  addBox(diveR, 0.65, 0.06, 0.42, darkMetal, [0.25, 0, 0]);
  root.add(diveR);

  // Shrouded 7-blade rear brass propeller
  addTorus(root, 0.44, 0.05, 10, 24, darkMetal, [0, 0.25, 2.85]);
  const prop = new THREE.Group();
  prop.name = 'propeller_main';
  prop.position.set(0, 0.25, 2.85);
  for (let i = 0; i < 6; i++) {
    addBox(prop, 0.68, 0.05, 0.1, mat(0xfbbf24, 0.9, 0.2), [0, 0, 0], [0, 0, (i * Math.PI) / 6]);
  }
  root.add(prop);

  // Forward subsea floodlights
  [-0.55, 0.55].forEach((x) => {
    addCyl(root, 0.08, 0.08, 0.14, 12, cyanGlow, [x, -0.12, -1.45], [Math.PI / 2, 0, 0]);
  });

  const clip = new THREE.AnimationClip('SubmarinePropulsionCycle', 1.2, [
    spinTrack('propeller_main', 'z', 0.6, 1),
    spinTrack('periscope', 'y', 1.2, 1),
  ]);

  return { root, animations: [clip] };
}

// 6. HOT-AIR BALLOON (Destination 06 — Industry Certifications)
function buildHotAirBalloon() {
  const root = new THREE.Group();
  root.name = 'balloon_root';

  const wickerMat = mat(0x92400e, 0.1, 0.85);
  const brassMat = mat(0xd97706, 0.88, 0.2);
  const ropeMat = mat(0xcbd5e1, 0.3, 0.6);
  const goldMat = mat(0xf59e0b, 0.35, 0.45);
  const cyanMat = mat(0x06b6d4, 0.35, 0.45);
  const emeraldMat = mat(0x10b981, 0.35, 0.45);
  const flameMat = emissiveMat(0xf97316, 2.8);

  // Basket group (around y = 0.35 so rider stands nicely at y = 0.25)
  const basket = new THREE.Group();
  basket.name = 'basket_group';
  addBox(basket, 1.15, 0.08, 1.15, wickerMat, [0, 0.04, 0]); // floor
  addBox(basket, 1.15, 0.65, 0.08, wickerMat, [0, 0.38, -0.54]);
  addBox(basket, 1.15, 0.65, 0.08, wickerMat, [0, 0.38, 0.54]);
  addBox(basket, 0.08, 0.65, 1.15, wickerMat, [-0.54, 0.38, 0]);
  addBox(basket, 0.08, 0.65, 1.15, wickerMat, [0.54, 0.38, 0]);
  // Corner struts up to burner frame
  [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].forEach(([x, z]) => {
    addCyl(basket, 0.025, 0.025, 1.5, 8, ropeMat, [x, 1.15, z]);
  });
  // Burner assembly
  addBox(basket, 0.45, 0.1, 0.45, brassMat, [0, 1.75, 0]);
  const flame = new THREE.Group();
  flame.name = 'burner_flame';
  flame.position.set(0, 1.85, 0);
  addCone(flame, 0.16, 0.52, 12, flameMat, [0, 0.25, 0]);
  basket.add(flame);
  root.add(basket);

  // Balloon Envelope Dome above basket
  const env = new THREE.Group();
  env.name = 'envelope_group';
  env.position.set(0, 3.35, 0);
  // Multi-gore colorful envelope
  addSphere(env, 1.55, 24, 18, goldMat, [0, 0.15, 0], [1, 1.25, 1]);
  addTorus(env, 1.52, 0.09, 10, 28, cyanMat, [0, 0.15, 0], [Math.PI / 2, 0, 0]);
  addTorus(env, 1.22, 0.08, 10, 28, emeraldMat, [0, 0.95, 0], [Math.PI / 2, 0, 0]);
  addTorus(env, 1.12, 0.08, 10, 28, cyanMat, [0, -0.75, 0], [Math.PI / 2, 0, 0]);
  addCyl(env, 0.62, 0.48, 0.55, 18, darkOrBrass(brassMat), [0, -1.45, 0]);
  root.add(env);

  const clip = new THREE.AnimationClip('BalloonBurnerCycle', 2.0, [
    pulseScaleTrack('burner_flame', 1.0, 0.85, 1.35),
    hoverTrack('envelope_group', 3.35, 0.05, 2.0),
  ]);

  return { root, animations: [clip] };
}

function darkOrBrass(m) {
  return m;
}

// 7. CYBER MOTORCYCLE (Destination 07 — Core Skills & Expertise)
function buildMotorcycle() {
  const root = new THREE.Group();
  root.name = 'motorcycle_root';

  const frameMat = mat(0x0f172a, 0.9, 0.22);
  const chromeMat = mat(0xf8fafc, 0.95, 0.12);
  const tireMat = mat(0x020617, 0.2, 0.85);
  const greenGlow = emissiveMat(0x10b981, 2.2);
  const cyanGlow = emissiveMat(0x00e5ff, 2.0);

  const chassis = new THREE.Group();
  chassis.name = 'chassis_group';
  root.add(chassis);

  // Sculpted chassis, tank & tail
  addBox(chassis, 0.38, 0.36, 1.55, frameMat, [0, 0.58, 0]);
  addBox(chassis, 0.42, 0.24, 0.72, chromeMat, [0, 0.8, -0.25], [0.15, 0, 0]); // fuel tank
  addBox(chassis, 0.3, 0.12, 0.65, mat(0x1e293b, 0.3, 0.8), [0, 0.72, 0.35]); // rider saddle
  addBox(chassis, 0.44, 0.05, 1.2, greenGlow, [0, 0.58, 0]); // neon side strip
  // Front aero fairing + headlight
  addCone(chassis, 0.26, 0.65, 6, frameMat, [0, 0.74, -0.95], [-Math.PI / 2, 0, 0]);
  addBox(chassis, 0.24, 0.1, 0.08, cyanGlow, [0, 0.72, -1.25]);
  // Twin rear exhausts
  [-0.22, 0.22].forEach((x) => {
    addCyl(chassis, 0.05, 0.06, 0.85, 10, chromeMat, [x, 0.42, 0.72], [Math.PI / 2 + 0.15, 0, 0]);
  });

  // Rear wheel
  const wheelRear = new THREE.Group();
  wheelRear.name = 'wheel_rear';
  wheelRear.position.set(0, 0.36, 0.95);
  addTorus(wheelRear, 0.34, 0.09, 12, 24, tireMat, [0, 0, 0], [0, Math.PI / 2, 0]);
  addTorus(wheelRear, 0.26, 0.025, 8, 24, greenGlow, [0, 0, 0], [0, Math.PI / 2, 0]);
  addBox(wheelRear, 0.04, 0.52, 0.04, chromeMat);
  addBox(wheelRear, 0.04, 0.04, 0.52, chromeMat);
  root.add(wheelRear);

  // Front steering fork + handlebars + front wheel
  const fork = new THREE.Group();
  fork.name = 'steering_fork';
  fork.position.set(0, 0.68, -0.78);
  addCyl(fork, 0.035, 0.035, 0.72, 10, chromeMat, [-0.14, -0.18, -0.12], [-0.35, 0, 0]);
  addCyl(fork, 0.035, 0.035, 0.72, 10, chromeMat, [0.14, -0.18, -0.12], [-0.35, 0, 0]);
  addCyl(fork, 0.025, 0.025, 0.72, 10, chromeMat, [0, 0.24, 0.05], [0, 0, Math.PI / 2]); // handlebars

  const wheelFront = new THREE.Group();
  wheelFront.name = 'wheel_front';
  wheelFront.position.set(0, -0.34, -0.25);
  addTorus(wheelFront, 0.33, 0.08, 12, 24, tireMat, [0, 0, 0], [0, Math.PI / 2, 0]);
  addTorus(wheelFront, 0.25, 0.025, 8, 24, cyanGlow, [0, 0, 0], [0, Math.PI / 2, 0]);
  addBox(wheelFront, 0.04, 0.5, 0.04, chromeMat);
  addBox(wheelFront, 0.04, 0.04, 0.5, chromeMat);
  fork.add(wheelFront);
  root.add(fork);

  const clip = new THREE.AnimationClip('MotorcycleWheelCycle', 0.6, [
    spinTrack('wheel_front', 'x', 0.6, -1),
    spinTrack('wheel_rear', 'x', 0.6, -1),
  ]);

  return { root, animations: [clip] };
}

// 8. AUTONOMOUS TRANSIT POD (Destination 08 — Technical Skills)
function buildTransitPod() {
  const root = new THREE.Group();
  root.name = 'transit_pod_root';

  const metalMat = mat(0xe2e8f0, 0.9, 0.16);
  const darkMat = mat(0x0f172a, 0.88, 0.24);
  const indigoGlow = emissiveMat(0x818cf8, 2.0);
  const cyanGlow = emissiveMat(0x00e5ff, 2.0);
  const glass = glassMat(0xa5b4fc, 0.36);

  // Lower magnetic base chassis
  addCyl(root, 1.05, 0.95, 0.28, 24, darkMat, [0, 0.18, 0]);
  addBox(root, 1.35, 0.24, 2.6, metalMat, [0, 0.24, 0]);

  // Transparent panoramic glass capsule shell
  addSphere(root, 1.05, 24, 18, glass, [0, 0.72, 0], [0.85, 0.72, 1.35]);
  // Structural titanium arch ring
  addTorus(root, 0.92, 0.055, 10, 28, metalMat, [0, 0.72, 0]);

  // Interior lounge seat & holographic dashboard
  addBox(root, 0.55, 0.3, 0.42, darkMat, [0, 0.42, 0.1]);
  const consoleNode = new THREE.Group();
  consoleNode.name = 'interior_console';
  consoleNode.position.set(0, 0.58, -0.65);
  addBox(consoleNode, 0.7, 0.14, 0.12, cyanGlow, [0, 0, 0], [-0.3, 0, 0]);
  root.add(consoleNode);

  // Sliding glass boarding doors
  const doorL = new THREE.Group();
  doorL.name = 'door_left';
  doorL.position.set(-0.78, 0.65, 0);
  addBox(doorL, 0.05, 0.68, 0.85, glass);
  addBox(doorL, 0.06, 0.04, 0.85, indigoGlow, [0, 0.32, 0]);
  root.add(doorL);

  const doorR = new THREE.Group();
  doorR.name = 'door_right';
  doorR.position.set(0.78, 0.65, 0);
  addBox(doorR, 0.05, 0.68, 0.85, glass);
  addBox(doorR, 0.06, 0.04, 0.85, indigoGlow, [0, 0.32, 0]);
  root.add(doorR);

  // Spinning magnetic levitation ring underneath
  const magRing = new THREE.Group();
  magRing.name = 'mag_ring';
  magRing.position.set(0, 0.02, 0);
  addTorus(magRing, 0.9, 0.045, 10, 28, cyanGlow, [0, 0, 0], [Math.PI / 2, 0, 0]);
  addBox(magRing, 1.6, 0.02, 0.06, indigoGlow);
  root.add(magRing);

  const clip = new THREE.AnimationClip('TransitPodMagCycle', 1.2, [
    spinTrack('mag_ring', 'y', 1.2, 1),
  ]);

  return { root, animations: [clip] };
}

// 9. PASSENGER AEROPLANE (Destination 09 — Communication Endpoints)
function buildAeroplane() {
  const root = new THREE.Group();
  root.name = 'aeroplane_root';

  const whiteHull = mat(0xf8fafc, 0.72, 0.2);
  const slateMat = mat(0x1e293b, 0.88, 0.24);
  const cyanGlow = emissiveMat(0x00e5ff, 2.0);
  const roseGlow = emissiveMat(0xf43f5e, 1.8);
  const glass = glassMat(0x38bdf8, 0.5);

  // Main streamlined passenger fuselage
  addCyl(root, 0.52, 0.52, 3.8, 20, whiteHull, [0, 0.68, 0.1], [Math.PI / 2, 0, 0]);
  // Aerodynamic cockpit nose cone
  addCone(root, 0.52, 1.3, 20, whiteHull, [0, 0.68, -2.45], [-Math.PI / 2, 0, 0]);
  // Cockpit windshield
  addBox(root, 0.62, 0.24, 0.55, glass, [0, 0.92, -1.92], [0.35, 0, 0]);
  // Tail cone
  addCone(root, 0.52, 1.1, 20, slateMat, [0, 0.72, 2.55], [Math.PI / 2, 0, 0]);

  // Passenger window line along both sides
  [-0.51, 0.51].forEach((x) => {
    for (let z = -1.2; z <= 1.4; z += 0.35) {
      addBox(root, 0.03, 0.14, 0.18, glass, [x, 0.76, z]);
    }
    addBox(root, 0.03, 0.05, 3.4, cyanGlow, [x, 0.58, 0.1]);
  });

  // Swept main wings + winglets
  addBox(root, 4.6, 0.08, 1.15, whiteHull, [0, 0.56, 0.1]);
  addBox(root, 0.06, 0.45, 0.55, roseGlow, [-2.3, 0.76, 0.25], [0, 0, -0.25]);
  addBox(root, 0.06, 0.45, 0.55, cyanGlow, [2.3, 0.76, 0.25], [0, 0, 0.25]);

  // Tailplane & vertical stabilizer
  addBox(root, 1.8, 0.06, 0.65, whiteHull, [0, 0.85, 2.35]);
  addBox(root, 0.07, 1.05, 0.95, slateMat, [0, 1.32, 2.25], [-0.2, 0, 0]);
  addBox(root, 0.08, 0.22, 0.75, cyanGlow, [0, 1.72, 2.32], [-0.2, 0, 0]);

  // Twin under-wing turbofan engines with spinning fan blades
  [-1.15, 1.15].forEach((x, idx) => {
    addCyl(root, 0.24, 0.22, 0.95, 16, slateMat, [x, 0.36, -0.15], [Math.PI / 2, 0, 0]);
    const fan = new THREE.Group();
    fan.name = idx === 0 ? 'fan_left' : 'fan_right';
    fan.position.set(x, 0.36, -0.58);
    for (let b = 0; b < 6; b++) {
      addBox(fan, 0.38, 0.04, 0.04, whiteHull, [0, 0, 0], [0, 0, (b * Math.PI) / 6]);
    }
    root.add(fan);
    addCone(root, 0.16, 0.7, 12, cyanGlow, [x, 0.36, 0.65], [Math.PI / 2, 0, 0]);
  });

  // Boarding door + retractable stairs
  const door = new THREE.Group();
  door.name = 'boarding_door';
  door.position.set(-0.52, 0.68, -1.15);
  addBox(door, 0.06, 0.58, 0.42, slateMat);
  root.add(door);

  const stairs = new THREE.Group();
  stairs.name = 'boarding_stairs';
  stairs.position.set(-0.85, 0.24, -1.15);
  for (let s = 0; s < 4; s++) {
    addBox(stairs, 0.16, 0.05, 0.45, cyanGlow, [-0.15 * s, -0.12 * s + 0.18, 0]);
  }
  root.add(stairs);

  // Retractable landing gear (front + main left/right)
  const gearSpecs = [
    { name: 'gear_front', pos: [0, 0.18, -1.45] },
    { name: 'gear_left', pos: [-0.65, 0.18, 0.25] },
    { name: 'gear_right', pos: [0.65, 0.18, 0.25] },
  ];
  gearSpecs.forEach((g) => {
    const gg = new THREE.Group();
    gg.name = g.name;
    gg.position.set(...g.pos);
    addCyl(gg, 0.035, 0.035, 0.36, 8, slateMat);
    addCyl(gg, 0.11, 0.11, 0.08, 12, mat(0x020617, 0.2, 0.85), [0, -0.16, 0], [0, 0, Math.PI / 2]);
    root.add(gg);
  });

  const clip = new THREE.AnimationClip('AeroplaneTurbofanCycle', 0.4, [
    spinTrack('fan_left', 'z', 0.4, 1),
    spinTrack('fan_right', 'z', 0.4, -1),
  ]);

  return { root, animations: [clip] };
}

const VEHICLES = [
  { file: 'hovercraft.glb', builder: buildHovercraft },
  { file: 'drone.glb', builder: buildDrone },
  { file: 'maglev-train.glb', builder: buildMaglevTrain },
  { file: 'spacecraft.glb', builder: buildSpacecraft },
  { file: 'submarine.glb', builder: buildSubmarine },
  { file: 'hot-air-balloon.glb', builder: buildHotAirBalloon },
  { file: 'cyber-motorcycle.glb', builder: buildMotorcycle },
  { file: 'transit-pod.glb', builder: buildTransitPod },
  { file: 'aeroplane.glb', builder: buildAeroplane },
];

async function exportGLB(scene, animations, filePath) {
  const exporter = new GLTFExporter();
  const arrayBuffer = await new Promise((resolve, reject) => {
    exporter.parse(
      scene,
      (res) => resolve(res),
      (err) => reject(err),
      { binary: true, animations }
    );
  });
  fs.writeFileSync(filePath, Buffer.from(arrayBuffer));
  return arrayBuffer;
}

async function verifyGLB(arrayBuffer, fileName) {
  const loader = new GLTFLoader();
  const gltf = await new Promise((resolve, reject) => {
    loader.parse(arrayBuffer, '', resolve, reject);
  });
  let meshCount = 0;
  gltf.scene.traverse((obj) => {
    if (obj.isMesh) meshCount++;
  });
  if (meshCount === 0) {
    throw new Error(`${fileName} has 0 meshes`);
  }
  console.log(
    `[VERIFIED] ${fileName.padEnd(22)} | ${(arrayBuffer.byteLength / 1024).toFixed(1).padStart(6)} KB | ${String(meshCount).padStart(2)} meshes | ${gltf.animations.length} clip(s)`
  );
}

async function main() {
  for (const v of VEHICLES) {
    const { root, animations } = v.builder();
    const outPath = path.join(OUT_DIR, v.file);
    const buf = await exportGLB(root, animations, outPath);
    await verifyGLB(buf, v.file);
  }
  console.log(`\nSuccessfully generated and verified ${VEHICLES.length} animated vehicle GLB files.`);
}

main().catch((err) => {
  console.error('GLB generation failed:', err);
  process.exit(1);
});
