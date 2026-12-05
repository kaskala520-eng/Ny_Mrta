import * as THREE from 'three';

export type RoboConEmotion =
  | 'welcoming'
  | 'happy'
  | 'explaining'
  | 'thinking'
  | 'encouraging'
  | 'empathetic'
  | 'listening';

export interface RoboConMaterialSet {
  armorWhite: THREE.MeshPhysicalMaterial;
  armorPearlTrim: THREE.MeshStandardMaterial;
  jointDark: THREE.MeshStandardMaterial;
  visorGlass: THREE.MeshPhysicalMaterial;
  headsetBlue: THREE.MeshPhysicalMaterial;
  glowCyan: THREE.MeshStandardMaterial;
  eyeIris: THREE.MeshStandardMaterial;
  eyeScleraGlow: THREE.MeshBasicMaterial;
  lipOuter: THREE.MeshStandardMaterial;
  mouthCavity: THREE.MeshBasicMaterial;
  chestBadge: THREE.MeshStandardMaterial;
  holoDocScreen: THREE.MeshStandardMaterial;
  holoDocFrame: THREE.MeshStandardMaterial;
  micTipGlow: THREE.MeshStandardMaterial;
  floorDisc: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  textures: THREE.Texture[];
  dispose: () => void;
}

export function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : (gl as WebGLRenderingContext).RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Generates crisp "RoboCon" chest plate color & emissive textures
 */
function createChestBadgeTextures(maxAniso: number): {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 384;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d')!;

  // Dark metallic sapphire base plate
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#091833');
  grad.addColorStop(0.5, '#0f2854');
  grad.addColorStop(1, '#091833');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Inner subtle frame
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(22, 22, w - 44, h - 44, 42);
  ctx.stroke();

  // Accent lines left & right
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(68, h / 2 - 4, 88, 8);
  ctx.fillRect(w - 156, h / 2 - 4, 88, 8);

  // Crisp "RoboCon" emblem text
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 148px "Plus Jakarta Sans", "Outfit", "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#e0f7ff';
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 24;
  ctx.fillText('RoboCon', w / 2, h / 2 + 4);

  // Emissive mask (only frame + RoboCon letters glow)
  const emCanvas = document.createElement('canvas');
  emCanvas.width = w;
  emCanvas.height = h;
  const ectx = emCanvas.getContext('2d')!;
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, w, h);

  ectx.strokeStyle = '#14b8ff';
  ectx.lineWidth = 10;
  ectx.beginPath();
  ectx.roundRect(22, 22, w - 44, h - 44, 42);
  ectx.stroke();

  ectx.fillStyle = '#22d3ee';
  ectx.fillRect(68, h / 2 - 4, 88, 8);
  ectx.fillRect(w - 156, h / 2 - 4, 88, 8);

  ectx.textAlign = 'center';
  ectx.textBaseline = 'middle';
  ectx.font = '900 148px "Plus Jakarta Sans", "Outfit", "Segoe UI", Arial, sans-serif';
  ectx.fillStyle = '#7dd3fc';
  ectx.fillText('RoboCon', w / 2, h / 2 + 4);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = maxAniso;

  return { map, emissiveMap };
}

/**
 * Generates glowing 3D holographic document surface matching the reference robot image
 */
function createHoloDocTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = Math.round(size * 1.2);
  const ctx = canvas.getContext('2d')!;

  const w = canvas.width;
  const h = canvas.height;

  // Translucent cyan holographic glass card
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, 'rgba(14, 165, 233, 0.30)');
  bg.addColorStop(0.5, 'rgba(56, 189, 248, 0.42)');
  bg.addColorStop(1, 'rgba(2, 132, 199, 0.34)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(16, 16, w - 32, h - 32, 42);
  ctx.fill();

  // Outer glowing border
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.95)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(16, 16, w - 32, h - 32, 42);
  ctx.stroke();

  // Inner document sheet with folded top-right corner (reference motif)
  const docX = 88;
  const docY = 92;
  const docW = w - 176;
  const docH = h - 184;
  const fold = 72;

  const docGrad = ctx.createLinearGradient(docX, docY, docX + docW, docY + docH);
  docGrad.addColorStop(0, '#bae6fd');
  docGrad.addColorStop(1, '#38bdf8');
  ctx.fillStyle = docGrad;

  ctx.beginPath();
  ctx.moveTo(docX + 24, docY);
  ctx.lineTo(docX + docW - fold, docY);
  ctx.lineTo(docX + docW, docY + fold);
  ctx.lineTo(docX + docW, docY + docH - 24);
  ctx.quadraticCurveTo(docX + docW, docY + docH, docX + docW - 24, docY + docH);
  ctx.lineTo(docX + 24, docY + docH);
  ctx.quadraticCurveTo(docX, docY + docH, docX, docY + docH - 24);
  ctx.lineTo(docX, docY + 24);
  ctx.quadraticCurveTo(docX, docY, docX + 24, docY);
  ctx.closePath();
  ctx.fill();

  // Folded corner flap
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.moveTo(docX + docW - fold, docY);
  ctx.lineTo(docX + docW - fold, docY + fold);
  ctx.lineTo(docX + docW, docY + fold);
  ctx.closePath();
  ctx.fill();

  // Document text lines (clean & luminous)
  ctx.fillStyle = '#082f49';
  const lineWidths = [0.56, 0.72, 0.72, 0.64, 0.45];
  lineWidths.forEach((ratio, idx) => {
    const ly = docY + 115 + idx * 52;
    ctx.beginPath();
    ctx.roundRect(docX + 42, ly, (docW - 84) * ratio, 22, 11);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

/**
 * Generates radial luminous iris texture for expressive Pixar-style glowing blue eyes
 */
function createPixarIrisTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  const grad = ctx.createRadialGradient(c, c, 12, c, c, c);
  grad.addColorStop(0.0, '#ffffff');
  grad.addColorStop(0.2, '#e0f7ff');
  grad.addColorStop(0.45, '#38bdf8');
  grad.addColorStop(0.75, '#0284c7');
  grad.addColorStop(0.95, '#075985');
  grad.addColorStop(1.0, '#042f4b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle iris fibers
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 36; i++) {
    const ang = (i / 36) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(ang) * 32, c + Math.sin(ang) * 32);
    ctx.lineTo(c + Math.cos(ang) * 114, c + Math.sin(ang) * 114);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

/**
 * Soft contact shadow texture under RoboCon's feet
 */
function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;
  const grad = ctx.createRadialGradient(c, c, 10, c, c, c);
  grad.addColorStop(0, 'rgba(2, 10, 28, 0.72)');
  grad.addColorStop(0.55, 'rgba(4, 20, 52, 0.35)');
  grad.addColorStop(1, 'rgba(4, 20, 52, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Futuristic studio floor grid/ring texture
 */
function createStudioFloorTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  const base = ctx.createRadialGradient(c, c, 16, c, c, c);
  base.addColorStop(0, '#0d316d');
  base.addColorStop(0.45, '#071b42');
  base.addColorStop(1, '#030b1f');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  // Subtle concentric futuristic studio rings
  [115, 165, 215].forEach((r, idx) => {
    ctx.strokeStyle = idx === 1 ? 'rgba(56, 189, 248, 0.55)' : 'rgba(56, 189, 248, 0.22)';
    ctx.lineWidth = idx === 1 ? 4 : 2;
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function createRoboConMaterials(renderer: THREE.WebGLRenderer): RoboConMaterialSet {
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);
  const chestTex = createChestBadgeTextures(maxAniso);
  const holoDocTex = createHoloDocTexture(maxAniso);
  const irisTex = createPixarIrisTexture(maxAniso);
  const shadowTex = createContactShadowTexture();
  const floorTex = createStudioFloorTexture(maxAniso);

  const armorWhite = new THREE.MeshPhysicalMaterial({
    color: 0xf4f7fc,
    roughness: 0.22,
    metalness: 0.08,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.05,
  });

  const armorPearlTrim = new THREE.MeshStandardMaterial({
    color: 0xdbe6f6,
    roughness: 0.34,
    metalness: 0.22,
  });

  const jointDark = new THREE.MeshStandardMaterial({
    color: 0x152238,
    roughness: 0.45,
    metalness: 0.72,
  });

  const visorGlass = new THREE.MeshPhysicalMaterial({
    color: 0x040b18,
    roughness: 0.08,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });

  const headsetBlue = new THREE.MeshPhysicalMaterial({
    color: 0x1456d1,
    roughness: 0.25,
    metalness: 0.55,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
  });

  const glowCyan = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x0ea5e9),
    emissiveIntensity: 1.8,
    roughness: 0.2,
    metalness: 0.1,
  });

  const eyeIris = new THREE.MeshStandardMaterial({
    map: irisTex,
    emissiveMap: irisTex,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 1.75,
    roughness: 0.12,
    metalness: 0.05,
  });

  const eyeScleraGlow = new THREE.MeshBasicMaterial({
    color: 0xffffff,
  });

  const lipOuter = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: new THREE.Color(0x0284c7),
    emissiveIntensity: 0.9,
    roughness: 0.28,
    metalness: 0.2,
  });

  const mouthCavity = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.85,
  });

  const chestBadge = new THREE.MeshStandardMaterial({
    map: chestTex.map,
    emissiveMap: chestTex.emissiveMap,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 1.35,
    roughness: 0.26,
    metalness: 0.35,
  });

  const holoDocScreen = new THREE.MeshStandardMaterial({
    map: holoDocTex,
    emissiveMap: holoDocTex,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 1.45,
    transparent: true,
    opacity: 0.92,
    roughness: 0.15,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });

  const holoDocFrame = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: new THREE.Color(0x0ea5e9),
    emissiveIntensity: 1.9,
    transparent: true,
    opacity: 0.55,
    roughness: 0.15,
  });

  const micTipGlow = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: new THREE.Color(0x0ea5e9),
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });

  const floorDisc = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: 0.42,
    metalness: 0.25,
  });

  const contactShadow = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.7,
  });

  const textures = [
    chestTex.map,
    chestTex.emissiveMap,
    holoDocTex,
    irisTex,
    shadowTex,
    floorTex,
  ];

  const allMaterials = [
    armorWhite,
    armorPearlTrim,
    jointDark,
    visorGlass,
    headsetBlue,
    glowCyan,
    eyeIris,
    eyeScleraGlow,
    lipOuter,
    mouthCavity,
    chestBadge,
    holoDocScreen,
    holoDocFrame,
    micTipGlow,
    floorDisc,
    contactShadow,
  ];

  return {
    armorWhite,
    armorPearlTrim,
    jointDark,
    visorGlass,
    headsetBlue,
    glowCyan,
    eyeIris,
    eyeScleraGlow,
    lipOuter,
    mouthCavity,
    chestBadge,
    holoDocScreen,
    holoDocFrame,
    micTipGlow,
    floorDisc,
    contactShadow,
    textures,
    dispose: () => {
      textures.forEach((t) => t.dispose());
      allMaterials.forEach((m) => m.dispose());
    },
  };
}
