import * as THREE from 'three';
import { RoboConEmotion, RoboConMaterialSet } from './roboconMaterials';

export interface RoboConRig {
  root: THREE.Group;
  bodyBounceGroup: THREE.Group;
  torsoGroup: THREE.Group;
  chestCoreMesh: THREE.Mesh;
  neckGroup: THREE.Group;
  headGroup: THREE.Group;
  eyeGroupL: THREE.Group;
  eyeGroupR: THREE.Group;
  irisL: THREE.Mesh;
  irisR: THREE.Mesh;
  eyelidUpperL: THREE.Mesh;
  eyelidUpperR: THREE.Mesh;
  eyelidLowerL: THREE.Mesh;
  eyelidLowerR: THREE.Mesh;
  browL: THREE.Mesh;
  browR: THREE.Mesh;
  mouthGroup: THREE.Group;
  upperLip: THREE.Mesh;
  lowerLip: THREE.Mesh;
  mouthInterior: THREE.Mesh;
  micTip: THREE.Mesh;
  shoulderR: THREE.Group;
  elbowR: THREE.Group;
  handR: THREE.Group;
  shoulderL: THREE.Group;
  elbowL: THREE.Group;
  handL: THREE.Group;
  holoDocGroup: THREE.Group;
  ambientParticles: THREE.Points;
  dispose: () => void;
}

export interface RoboConAnimState {
  elapsed: number;
  delta: number;
  emotion: RoboConEmotion;
  isSpeaking: boolean;
  isListening: boolean;
  pointingAtBoard?: boolean;
  boardSide?: 'viewer-left' | 'viewer-right';
  lookX: number; // -1..1
  lookY: number; // -1..1
  blinkAmount: number; // 0 (open) .. 1 (closed)
  speechPhase: number;
}

function createCurvedTubeLip(
  width: number,
  curveY: number,
  radius: number,
  material: THREE.Material
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-width, curveY * 0.55, -0.014),
    new THREE.Vector3(-width * 0.45, -curveY * 0.45, 0.008),
    new THREE.Vector3(0, -curveY, 0.015),
    new THREE.Vector3(width * 0.45, -curveY * 0.45, 0.008),
    new THREE.Vector3(width, curveY * 0.55, -0.014),
  ]);
  const geo = new THREE.TubeGeometry(curve, 24, radius, 10, false);
  return new THREE.Mesh(geo, material);
}

function buildHand(
  side: 'left' | 'right',
  mats: RoboConMaterialSet,
  registerGeo: (g: THREE.BufferGeometry) => THREE.BufferGeometry
): THREE.Group {
  const hand = new THREE.Group();
  const sign = side === 'left' ? 1 : -1;

  // Sculpted palm shell
  const palmGeo = registerGeo(new THREE.BoxGeometry(0.11, 0.125, 0.048));
  const palm = new THREE.Mesh(palmGeo, mats.armorWhite);
  palm.castShadow = true;
  hand.add(palm);

  // Dark inner palm pad + glowing emitter circle on left palm
  const padGeo = registerGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.012, 20));
  padGeo.rotateX(Math.PI / 2);
  const pad = new THREE.Mesh(padGeo, side === 'left' ? mats.glowCyan : mats.jointDark);
  pad.position.set(0, 0.005, 0.024);
  hand.add(pad);

  // Thumb
  const thumbGroup = new THREE.Group();
  thumbGroup.position.set(-sign * 0.062, -0.01, 0.015);
  thumbGroup.rotation.z = sign * 0.52;
  thumbGroup.rotation.y = -sign * 0.35;
  const thumbSeg1 = new THREE.Mesh(
    registerGeo(new THREE.CapsuleGeometry(0.013, 0.032, 6, 12)),
    mats.armorWhite
  );
  thumbSeg1.position.y = 0.024;
  thumbGroup.add(thumbSeg1);
  hand.add(thumbGroup);

  // 4 Articulated Friendly Fingers
  const fingerX = [-0.04, -0.013, 0.014, 0.04];
  const fingerLens = [0.056, 0.064, 0.06, 0.048];
  fingerX.forEach((fx, idx) => {
    const fGroup = new THREE.Group();
    fGroup.position.set(fx, 0.062, 0.004);
    fGroup.rotation.x = side === 'left' ? 0.32 : 0.22; // gently cupped open palm

    const prox = new THREE.Mesh(
      registerGeo(new THREE.CapsuleGeometry(0.011, fingerLens[idx] * 0.55, 6, 10)),
      mats.armorWhite
    );
    prox.position.y = fingerLens[idx] * 0.3;
    fGroup.add(prox);

    const joint = new THREE.Mesh(
      registerGeo(new THREE.SphereGeometry(0.0115, 10, 10)),
      mats.jointDark
    );
    joint.position.y = fingerLens[idx] * 0.62;
    fGroup.add(joint);

    const dist = new THREE.Mesh(
      registerGeo(new THREE.CapsuleGeometry(0.01, fingerLens[idx] * 0.42, 6, 10)),
      mats.armorWhite
    );
    dist.position.set(0, fingerLens[idx] * 0.9, 0.01);
    dist.rotation.x = 0.34;
    fGroup.add(dist);

    hand.add(fGroup);
  });

  return hand;
}

function buildLeg(
  side: 'left' | 'right',
  mats: RoboConMaterialSet,
  registerGeo: (g: THREE.BufferGeometry) => THREE.BufferGeometry
): THREE.Group {
  const leg = new THREE.Group();
  const xOffset = side === 'left' ? 0.145 : -0.145;
  leg.position.set(xOffset, 0, 0);

  // Grounded Stylized Pixar Boot (Bottom flush at y = 0)
  const soleGeo = registerGeo(new THREE.BoxGeometry(0.145, 0.032, 0.25));
  const sole = new THREE.Mesh(soleGeo, mats.jointDark);
  sole.position.set(0, 0.016, 0.038);
  sole.castShadow = true;
  sole.receiveShadow = true;
  leg.add(sole);

  const footShellGeo = registerGeo(new THREE.SphereGeometry(0.078, 22, 18));
  footShellGeo.scale(0.95, 0.72, 1.48);
  const footShell = new THREE.Mesh(footShellGeo, mats.armorWhite);
  footShell.position.set(0, 0.068, 0.042);
  footShell.castShadow = true;
  leg.add(footShell);

  // Cyan foot trim band
  const footRingGeo = registerGeo(new THREE.TorusGeometry(0.056, 0.008, 12, 26));
  footRingGeo.rotateX(Math.PI / 2);
  const footRing = new THREE.Mesh(footRingGeo, mats.glowCyan);
  footRing.position.set(0, 0.115, 0);
  leg.add(footRing);

  // Ankle Sphere
  const ankle = new THREE.Mesh(
    registerGeo(new THREE.SphereGeometry(0.05, 16, 14)),
    mats.jointDark
  );
  ankle.position.set(0, 0.13, 0);
  leg.add(ankle);

  // Sculpted Shin Armor (LatheGeometry)
  const shinPoints = [
    new THREE.Vector2(0.048, 0),
    new THREE.Vector2(0.072, 0.12),
    new THREE.Vector2(0.078, 0.25),
    new THREE.Vector2(0.066, 0.36),
    new THREE.Vector2(0.05, 0.38),
  ];
  const shinGeo = registerGeo(new THREE.LatheGeometry(shinPoints, 28));
  const shin = new THREE.Mesh(shinGeo, mats.armorWhite);
  shin.position.set(0, 0.135, 0);
  shin.castShadow = true;
  leg.add(shin);

  // Knee Joint + Guard
  const knee = new THREE.Mesh(
    registerGeo(new THREE.SphereGeometry(0.058, 18, 16)),
    mats.jointDark
  );
  knee.position.set(0, 0.525, 0.005);
  leg.add(knee);

  const kneeCap = new THREE.Mesh(
    registerGeo(new THREE.SphereGeometry(0.052, 18, 14)),
    mats.armorPearlTrim
  );
  kneeCap.scale.set(1.0, 1.05, 0.65);
  kneeCap.position.set(0, 0.535, 0.042);
  leg.add(kneeCap);

  // Sculpted Thigh Armor (LatheGeometry)
  const thighPoints = [
    new THREE.Vector2(0.056, 0),
    new THREE.Vector2(0.08, 0.14),
    new THREE.Vector2(0.088, 0.28),
    new THREE.Vector2(0.076, 0.38),
    new THREE.Vector2(0.055, 0.41),
  ];
  const thighGeo = registerGeo(new THREE.LatheGeometry(thighPoints, 28));
  const thigh = new THREE.Mesh(thighGeo, mats.armorWhite);
  thigh.position.set(0, 0.535, 0);
  thigh.castShadow = true;
  leg.add(thigh);

  // Hip Socket
  const hip = new THREE.Mesh(
    registerGeo(new THREE.SphereGeometry(0.064, 18, 16)),
    mats.jointDark
  );
  hip.position.set(0, 0.94, 0);
  leg.add(hip);

  return leg;
}

export function buildRoboConCharacter(mats: RoboConMaterialSet): RoboConRig {
  const geometries: THREE.BufferGeometry[] = [];
  const registerGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  const root = new THREE.Group();

  // 1. Grounded Futuristic Studio Pedestal & Contact Shadow
  const floorDisc = new THREE.Mesh(
    registerGeo(new THREE.CylinderGeometry(1.55, 1.65, 0.035, 64)),
    mats.floorDisc
  );
  floorDisc.position.y = -0.018;
  floorDisc.receiveShadow = true;
  root.add(floorDisc);

  const shadowPlane = new THREE.Mesh(
    registerGeo(new THREE.PlaneGeometry(1.45, 1.15)),
    mats.contactShadow
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.003;
  root.add(shadowPlane);

  // Legs stay planted on y = 0, subtle welcoming stance
  const legL = buildLeg('left', mats, registerGeo);
  legL.rotation.y = -0.08;
  const legR = buildLeg('right', mats, registerGeo);
  legR.rotation.y = 0.08;
  root.add(legL, legR);

  // Pelvis base
  const pelvis = new THREE.Mesh(
    registerGeo(new THREE.CylinderGeometry(0.20, 0.165, 0.14, 28)),
    mats.armorWhite
  );
  pelvis.scale.set(1.05, 1, 0.78);
  pelvis.position.set(0, 0.98, 0);
  pelvis.castShadow = true;
  root.add(pelvis);

  // Upper body bounce group (breathes & sways gently above pelvis)
  const bodyBounceGroup = new THREE.Group();
  bodyBounceGroup.position.set(0, 1.05, 0);
  root.add(bodyBounceGroup);

  // Waist Mechanical Core
  const waistCore = new THREE.Mesh(
    registerGeo(new THREE.CylinderGeometry(0.135, 0.14, 0.12, 24)),
    mats.jointDark
  );
  waistCore.scale.set(1.05, 1, 0.8);
  waistCore.position.y = 0.03;
  bodyBounceGroup.add(waistCore);

  // Waist glowing trim ring
  const waistGlowRing = new THREE.Mesh(
    registerGeo(new THREE.TorusGeometry(0.142, 0.008, 10, 32)),
    mats.glowCyan
  );
  waistGlowRing.rotation.x = Math.PI / 2;
  waistGlowRing.scale.set(1.02, 0.78, 1);
  waistGlowRing.position.y = 0.04;
  bodyBounceGroup.add(waistGlowRing);

  // 2. Torso & Chest ("RoboCon" Emblem + Glowing Chest Reactor)
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.08, 0);
  bodyBounceGroup.add(torsoGroup);

  // Sculpted Pixar Athletic Chest Shell (LatheGeometry)
  const torsoPoints = [
    new THREE.Vector2(0.13, 0),
    new THREE.Vector2(0.18, 0.12),
    new THREE.Vector2(0.26, 0.30),
    new THREE.Vector2(0.27, 0.45),
    new THREE.Vector2(0.19, 0.56),
    new THREE.Vector2(0.10, 0.59),
  ];
  const torsoGeo = registerGeo(new THREE.LatheGeometry(torsoPoints, 36));
  const torsoMesh = new THREE.Mesh(torsoGeo, mats.armorWhite);
  torsoMesh.scale.set(1.12, 1.0, 0.78);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torsoGroup.add(torsoMesh);

  // Collar / Shoulder Yoke Accent
  const collar = new THREE.Mesh(
    registerGeo(new THREE.TorusGeometry(0.155, 0.022, 14, 32)),
    mats.jointDark
  );
  collar.rotation.x = Math.PI / 2 + 0.12;
  collar.position.set(0, 0.565, 0.01);
  torsoGroup.add(collar);

  // Glowing Blue Chest Core (Center Chest - Matching Reference Robot)
  const coreBezel = new THREE.Mesh(
    registerGeo(new THREE.TorusGeometry(0.062, 0.014, 16, 32)),
    mats.jointDark
  );
  coreBezel.position.set(0, 0.34, 0.21);
  torsoGroup.add(coreBezel);

  const chestCoreMesh = new THREE.Mesh(
    registerGeo(new THREE.SphereGeometry(0.054, 24, 20)),
    mats.glowCyan
  );
  chestCoreMesh.scale.set(1, 1, 0.45);
  chestCoreMesh.position.set(0, 0.34, 0.214);
  torsoGroup.add(chestCoreMesh);

  // Crisp "RoboCon" Name Badge right above Chest Core!
  const badgeBacking = new THREE.Mesh(
    registerGeo(new THREE.BoxGeometry(0.27, 0.095, 0.024)),
    mats.jointDark
  );
  badgeBacking.position.set(0, 0.46, 0.196);
  badgeBacking.rotation.x = -0.14;
  torsoGroup.add(badgeBacking);

  const badgeFace = new THREE.Mesh(
    registerGeo(new THREE.PlaneGeometry(0.252, 0.082)),
    mats.chestBadge
  );
  badgeFace.position.set(0, 0.461, 0.209);
  badgeFace.rotation.x = -0.14;
  torsoGroup.add(badgeFace);

  // Sleek Back Tech Pack (complete 360 silhouette)
  const backPack = new THREE.Mesh(
    registerGeo(new THREE.BoxGeometry(0.22, 0.26, 0.08)),
    mats.armorPearlTrim
  );
  backPack.position.set(0, 0.37, -0.185);
  backPack.castShadow = true;
  torsoGroup.add(backPack);

  const backStrip = new THREE.Mesh(
    registerGeo(new THREE.BoxGeometry(0.14, 0.024, 0.02)),
    mats.glowCyan
  );
  backStrip.position.set(0, 0.43, -0.224);
  torsoGroup.add(backStrip);

  // 3. Neck & Expressive Pixar Head
  const neckGroup = new THREE.Group();
  neckGroup.position.set(0, 0.57, 0.01);
  torsoGroup.add(neckGroup);

  for (let i = 0; i < 3; i++) {
    const neckRing = new THREE.Mesh(
      registerGeo(new THREE.CylinderGeometry(0.072 - i * 0.004, 0.076 - i * 0.004, 0.038, 22)),
      i === 1 ? mats.armorPearlTrim : mats.jointDark
    );
    neckRing.position.y = 0.025 + i * 0.04;
    neckGroup.add(neckRing);
  }

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.28, 0.01);
  neckGroup.add(headGroup);

  // Handsome Rounded Pixar Cranium + Friendly Tapered Jawline
  const craniumGeo = registerGeo(new THREE.SphereGeometry(0.245, 40, 32));
  craniumGeo.scale(0.98, 1.07, 1.04);
  const cranium = new THREE.Mesh(craniumGeo, mats.armorWhite);
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Lower Face / Cheek & Jawline Sculpt (gives youthful friendly male robot silhouette)
  const jawGeo = registerGeo(new THREE.SphereGeometry(0.195, 32, 24));
  jawGeo.scale(0.86, 0.72, 0.92);
  const jaw = new THREE.Mesh(jawGeo, mats.armorWhite);
  jaw.position.set(0, -0.115, 0.045);
  jaw.castShadow = true;
  headGroup.add(jaw);

  // Glossy Dark Visor Eye Recess Frame
  const visorGeo = registerGeo(new THREE.SphereGeometry(0.232, 36, 28, -Math.PI * 0.34, Math.PI * 0.68, Math.PI * 0.25, Math.PI * 0.30));
  visorGeo.scale(0.99, 1.04, 1.055);
  const visor = new THREE.Mesh(visorGeo, mats.visorGlass);
  visor.rotation.y = Math.PI / 2;
  visor.position.set(0, 0.032, 0.015);
  headGroup.add(visor);

  // Expressive Large Glowing Blue Pixar Eyes (Left & Right)
  const buildEye = (xSign: number) => {
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(xSign * 0.078, 0.036, 0.222);
    eyeGrp.rotation.y = xSign * 0.16;

    // Luminous Pixar Iris
    const iris = new THREE.Mesh(
      registerGeo(new THREE.SphereGeometry(0.048, 24, 20)),
      mats.eyeIris
    );
    iris.scale.set(1.0, 1.12, 0.42);
    eyeGrp.add(iris);

    // Dual Pixar Specular Catchlights (warm life & soul in his eyes!)
    const glintMain = new THREE.Mesh(
      registerGeo(new THREE.SphereGeometry(0.012, 12, 10)),
      mats.eyeScleraGlow
    );
    glintMain.position.set(0.016, 0.018, 0.02);
    glintMain.scale.set(1, 1, 0.45);
    eyeGrp.add(glintMain);

    const glintSoft = new THREE.Mesh(
      registerGeo(new THREE.SphereGeometry(0.006, 10, 8)),
      mats.eyeScleraGlow
    );
    glintSoft.position.set(-0.014, -0.015, 0.02);
    glintSoft.scale.set(1, 1, 0.45);
    eyeGrp.add(glintSoft);

    // Animated Upper & Lower Eyelids (sweep shut for blinks; lower lid pushes up for happy smile)
    const upperLidGeo = registerGeo(
      new THREE.SphereGeometry(0.053, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.54)
    );
    const eyelidUpper = new THREE.Mesh(upperLidGeo, mats.visorGlass);
    eyelidUpper.scale.set(1.04, 1.12, 0.54);
    eyelidUpper.rotation.x = -Math.PI * 0.46; // open by default
    eyeGrp.add(eyelidUpper);

    const lowerLidGeo = registerGeo(
      new THREE.SphereGeometry(0.053, 22, 16, 0, Math.PI * 2, Math.PI * 0.46, Math.PI * 0.54)
    );
    const eyelidLower = new THREE.Mesh(lowerLidGeo, mats.visorGlass);
    eyelidLower.scale.set(1.04, 1.12, 0.54);
    eyelidLower.rotation.x = Math.PI * 0.44; // open by default
    eyeGrp.add(eyelidLower);

    // Floating Luminous Eyebrow Arc
    const brow = new THREE.Mesh(
      registerGeo(new THREE.CapsuleGeometry(0.0065, 0.054, 6, 12)),
      mats.glowCyan
    );
    brow.rotation.z = Math.PI / 2;
    brow.position.set(0, 0.066, 0.008);
    eyeGrp.add(brow);

    headGroup.add(eyeGrp);
    return { eyeGrp, iris, eyelidUpper, eyelidLower, brow };
  };

  const leftEye = buildEye(1);
  const rightEye = buildEye(-1);

  // Expressive 3D Animated Mouth & Smile (Lips + Glowing Mouth Interior)
  const mouthGroup = new THREE.Group();
  mouthGroup.position.set(0, -0.105, 0.228);
  headGroup.add(mouthGroup);

  const upperLip = createCurvedTubeLip(0.055, -0.006, 0.0085, mats.lipOuter);
  registerGeo(upperLip.geometry);
  upperLip.position.y = 0.006;
  mouthGroup.add(upperLip);

  const lowerLip = createCurvedTubeLip(0.052, 0.014, 0.0085, mats.lipOuter);
  registerGeo(lowerLip.geometry);
  lowerLip.position.y = -0.004;
  mouthGroup.add(lowerLip);

  const mouthInterior = new THREE.Mesh(
    registerGeo(new THREE.SphereGeometry(0.036, 18, 12)),
    mats.mouthCavity
  );
  mouthInterior.scale.set(1.15, 0.15, 0.35);
  mouthInterior.position.set(0, 0.0, -0.005);
  mouthGroup.add(mouthInterior);

  // Futuristic Blue Headset with Dual Glowing Ear Cups + Boom Mic
  const headsetGroup = new THREE.Group();
  headGroup.add(headsetGroup);

  // Over-head futuristic band
  const headband = new THREE.Mesh(
    registerGeo(new THREE.TorusGeometry(0.258, 0.024, 16, 48, Math.PI * 1.06)),
    mats.headsetBlue
  );
  headband.rotation.z = -Math.PI * 0.03;
  headband.position.set(0, 0.03, -0.01);
  headsetGroup.add(headband);

  // Twin Ear Cups (Right & Left)
  [-1, 1].forEach((sign) => {
    const cupGroup = new THREE.Group();
    cupGroup.position.set(sign * 0.245, 0.015, -0.01);
    cupGroup.rotation.y = sign * (Math.PI / 2);

    const cupBase = new THREE.Mesh(
      registerGeo(new THREE.CylinderGeometry(0.095, 0.105, 0.062, 28)),
      mats.headsetBlue
    );
    cupBase.rotation.x = Math.PI / 2;
    cupGroup.add(cupBase);

    const cupCore = new THREE.Mesh(
      registerGeo(new THREE.CylinderGeometry(0.072, 0.072, 0.068, 28)),
      mats.jointDark
    );
    cupCore.rotation.x = Math.PI / 2;
    cupGroup.add(cupCore);

    const haloOuter = new THREE.Mesh(
      registerGeo(new THREE.TorusGeometry(0.076, 0.011, 14, 32)),
      mats.glowCyan
    );
    haloOuter.position.z = 0.035;
    cupGroup.add(haloOuter);

    const centerDot = new THREE.Mesh(
      registerGeo(new THREE.SphereGeometry(0.016, 14, 12)),
      mats.glowCyan
    );
    centerDot.position.z = 0.034;
    cupGroup.add(centerDot);

    headsetGroup.add(cupGroup);
  });

  // Curved Headset Boom Microphone reaching smoothly near RoboCon's right mouth corner
  const micCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.265, -0.02, 0.01),
    new THREE.Vector3(-0.255, -0.085, 0.12),
    new THREE.Vector3(-0.185, -0.115, 0.22),
    new THREE.Vector3(-0.10, -0.112, 0.255),
  ]);
  const micBoom = new THREE.Mesh(
    registerGeo(new THREE.TubeGeometry(micCurve, 24, 0.0085, 10, false)),
    mats.headsetBlue
  );
  headsetGroup.add(micBoom);

  const micTip = new THREE.Mesh(
    registerGeo(new THREE.CapsuleGeometry(0.014, 0.022, 8, 14)),
    mats.micTipGlow
  );
  micTip.rotation.z = Math.PI / 2 - 0.18;
  micTip.position.set(-0.092, -0.112, 0.258);
  headsetGroup.add(micTip);

  // 4. Right Arm (Welcoming & Expressive Teaching Gestures)
  const shoulderR = new THREE.Group();
  shoulderR.position.set(-0.33, 0.47, 0);
  torsoGroup.add(shoulderR);

  const shoulderDomeR = new THREE.Mesh(
    registerGeo(new THREE.SphereGeometry(0.092, 22, 18)),
    mats.armorWhite
  );
  shoulderDomeR.castShadow = true;
  shoulderR.add(shoulderDomeR);

  const shoulderRingR = new THREE.Mesh(
    registerGeo(new THREE.TorusGeometry(0.048, 0.009, 12, 24)),
    mats.glowCyan
  );
  shoulderRingR.rotation.y = Math.PI / 2;
  shoulderRingR.position.x = -0.088;
  shoulderR.add(shoulderRingR);

  const upperArmR = new THREE.Mesh(
    registerGeo(new THREE.CapsuleGeometry(0.056, 0.21, 10, 18)),
    mats.armorWhite
  );
  upperArmR.position.set(-0.02, -0.16, 0);
  upperArmR.castShadow = true;
  shoulderR.add(upperArmR);

  const elbowR = new THREE.Group();
  elbowR.position.set(-0.02, -0.31, 0);
  shoulderR.add(elbowR);

  const elbowBallR = new THREE.Mesh(
    registerGeo(new THREE.SphereGeometry(0.052, 16, 14)),
    mats.jointDark
  );
  elbowR.add(elbowBallR);

  const forearmR = new THREE.Mesh(
    registerGeo(new THREE.CapsuleGeometry(0.052, 0.20, 10, 18)),
    mats.armorWhite
  );
  forearmR.position.set(0, -0.15, 0);
  forearmR.castShadow = true;
  elbowR.add(forearmR);

  const handR = buildHand('right', mats, registerGeo);
  handR.position.set(0, -0.32, 0.01);
  handR.rotation.x = Math.PI; // fingers extend along arm
  elbowR.add(handR);

  // 5. Left Arm (Extended Open-Palm Presenting Glowing 3D Holographic Document)
  const shoulderL = new THREE.Group();
  shoulderL.position.set(0.33, 0.47, 0);
  torsoGroup.add(shoulderL);

  const shoulderDomeL = new THREE.Mesh(
    registerGeo(new THREE.SphereGeometry(0.092, 22, 18)),
    mats.armorWhite
  );
  shoulderDomeL.castShadow = true;
  shoulderL.add(shoulderDomeL);

  const shoulderRingL = new THREE.Mesh(
    registerGeo(new THREE.TorusGeometry(0.048, 0.009, 12, 24)),
    mats.glowCyan
  );
  shoulderRingL.rotation.y = Math.PI / 2;
  shoulderRingL.position.x = 0.088;
  shoulderL.add(shoulderRingL);

  const upperArmL = new THREE.Mesh(
    registerGeo(new THREE.CapsuleGeometry(0.056, 0.21, 10, 18)),
    mats.armorWhite
  );
  upperArmL.position.set(0.02, -0.16, 0);
  upperArmL.castShadow = true;
  shoulderL.add(upperArmL);

  const elbowL = new THREE.Group();
  elbowL.position.set(0.02, -0.31, 0);
  shoulderL.add(elbowL);

  const elbowBallL = new THREE.Mesh(
    registerGeo(new THREE.SphereGeometry(0.052, 16, 14)),
    mats.jointDark
  );
  elbowL.add(elbowBallL);

  const forearmL = new THREE.Mesh(
    registerGeo(new THREE.CapsuleGeometry(0.052, 0.20, 10, 18)),
    mats.armorWhite
  );
  forearmL.position.set(0, -0.15, 0);
  forearmL.castShadow = true;
  elbowL.add(forearmL);

  const handL = buildHand('left', mats, registerGeo);
  handL.position.set(0, -0.32, 0.01);
  handL.rotation.x = -Math.PI * 0.55;
  elbowL.add(handL);

  // 6. Floating 3D Holographic Glowing Document hovering above RoboCon's Left Palm
  const holoDocGroup = new THREE.Group();
  holoDocGroup.position.set(0.56, 0.42, 0.34);
  torsoGroup.add(holoDocGroup);

  const docPanel = new THREE.Mesh(
    registerGeo(new THREE.PlaneGeometry(0.38, 0.45)),
    mats.holoDocScreen
  );
  holoDocGroup.add(docPanel);

  // 3D Glass Edge Backing Thickness
  const docEdge = new THREE.Mesh(
    registerGeo(new THREE.BoxGeometry(0.39, 0.46, 0.012)),
    mats.holoDocFrame
  );
  docEdge.position.z = -0.008;
  holoDocGroup.add(docEdge);

  // Subtle upward holographic projection cone beneath document
  const beamCone = new THREE.Mesh(
    registerGeo(new THREE.ConeGeometry(0.18, 0.24, 24, 1, true)),
    mats.holoDocFrame
  );
  beamCone.rotation.x = Math.PI;
  beamCone.position.set(0, -0.27, 0);
  holoDocGroup.add(beamCone);

  // 7. Subtle Futuristic Ambient Floating Motes
  const particleCount = 36;
  const pPos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const angle = (i / particleCount) * Math.PI * 2;
    const rad = 0.8 + (i % 5) * 0.24;
    pPos[i * 3] = Math.cos(angle) * rad;
    pPos[i * 3 + 1] = 0.25 + ((i * 0.37) % 2.1);
    pPos[i * 3 + 2] = Math.sin(angle) * rad * 0.7 - 0.2;
  }
  const particleGeo = registerGeo(new THREE.BufferGeometry());
  particleGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0x7dd3fc,
    size: 0.032,
    transparent: true,
    opacity: 0.65,
  });
  const ambientParticles = new THREE.Points(particleGeo, particleMat);
  root.add(ambientParticles);

  return {
    root,
    bodyBounceGroup,
    torsoGroup,
    chestCoreMesh,
    neckGroup,
    headGroup,
    eyeGroupL: leftEye.eyeGrp,
    eyeGroupR: rightEye.eyeGrp,
    irisL: leftEye.iris,
    irisR: rightEye.iris,
    eyelidUpperL: leftEye.eyelidUpper,
    eyelidUpperR: rightEye.eyelidUpper,
    eyelidLowerL: leftEye.eyelidLower,
    eyelidLowerR: rightEye.eyelidLower,
    browL: leftEye.brow,
    browR: rightEye.brow,
    mouthGroup,
    upperLip,
    lowerLip,
    mouthInterior,
    micTip,
    shoulderR,
    elbowR,
    handR,
    shoulderL,
    elbowL,
    handL,
    holoDocGroup,
    ambientParticles,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      particleMat.dispose();
    },
  };
}

/**
 * Smooth frame-rate independent Pixar character kinematics:
 * breathing, lip-sync mouth articulation, blinking, eye tracking, emotion shifts & welcoming pose.
 */
export function updateRoboConAnimation(
  rig: RoboConRig,
  mats: RoboConMaterialSet,
  state: RoboConAnimState
) {
  const {
    elapsed,
    delta,
    emotion,
    isSpeaking,
    isListening,
    pointingAtBoard = false,
    boardSide = 'viewer-left',
    lookX,
    lookY,
    blinkAmount,
    speechPhase,
  } = state;
  const k = Math.min(1, delta * 9);
  // 1. Gentle Pixar Breathing & Welcoming Body Sway (always alive even when waiting!)
  const breathe = Math.sin(elapsed * 2.2) * 0.018;
  rig.bodyBounceGroup.position.y = THREE.MathUtils.lerp(
    rig.bodyBounceGroup.position.y,
    1.05 +
      breathe +
      (emotion === 'encouraging' && isSpeaking ? Math.abs(Math.sin(elapsed * 5)) * 0.022 : 0),
    k
  );

  // Torso lean & turn toward whiteboard when pointing/explaining, or gentle idle sway
  let targetTorsoX = Math.sin(elapsed * 1.25) * 0.032;
  let targetTorsoY = Math.sin(elapsed * 0.95) * 0.075;
  if (pointingAtBoard && (isSpeaking || emotion === 'explaining')) {
    targetTorsoY = boardSide === 'viewer-left' ? -0.22 : 0.22;
    targetTorsoX = 0.04 + Math.sin(elapsed * 2.6) * 0.025;
  } else if (emotion === 'listening') {
    targetTorsoX = 0.085;
  } else if (emotion === 'thinking') {
    targetTorsoY = -0.09 + Math.sin(elapsed * 0.85) * 0.04;
  }

  rig.torsoGroup.rotation.x = THREE.MathUtils.damp(rig.torsoGroup.rotation.x, targetTorsoX, 6, delta);
  rig.torsoGroup.rotation.y = THREE.MathUtils.damp(rig.torsoGroup.rotation.y, targetTorsoY, 5, delta);

  // 2. Head Look, Organic Idle Nodding & Expressive Tilt (always visibly alive while waiting)
  const idleNod = Math.sin(elapsed * 1.75) * 0.075 + Math.sin(elapsed * 0.85) * 0.035;
  const idleYaw = Math.sin(elapsed * 0.78) * 0.125;
  const idleTilt = Math.sin(elapsed * 1.15 + 0.5) * 0.075;

  let headTiltZ = idleTilt;
  let headPitch = -lookY * 0.14 + idleNod;
  let headYaw = lookX * 0.24 + idleYaw;

  if (emotion === 'thinking') {
    headTiltZ = -0.14 + Math.sin(elapsed * 1.2) * 0.035;
    headPitch = -0.06 + Math.sin(elapsed * 1.4) * 0.035;
    headYaw = 0.10 + Math.sin(elapsed * 0.7) * 0.06;
  } else if (emotion === 'empathetic') {
    headTiltZ = 0.12 + Math.sin(elapsed * 1.3) * 0.035;
    headPitch += 0.04;
  } else if (emotion === 'encouraging') {
    headTiltZ = Math.sin(elapsed * 4.5) * 0.07;
    headPitch -= 0.03;
  } else if (isSpeaking) {
    headPitch = -lookY * 0.1 + Math.sin(elapsed * 5.2) * 0.065;
    headTiltZ = Math.sin(elapsed * 2.7) * 0.065;
    // Periodically glance toward whiteboard while explaining, then back to student
    if (pointingAtBoard) {
      const glanceWave = Math.max(0, Math.sin(elapsed * 1.3));
      headYaw =
        lookX * 0.15 +
        (boardSide === 'viewer-left' ? -0.22 : 0.22) * glanceWave;
    }
  }

  rig.headGroup.rotation.y = THREE.MathUtils.damp(rig.headGroup.rotation.y, headYaw, 6, delta);
  rig.headGroup.rotation.x = THREE.MathUtils.damp(rig.headGroup.rotation.x, headPitch, 6, delta);
  rig.headGroup.rotation.z = THREE.MathUtils.damp(rig.headGroup.rotation.z, headTiltZ, 6, delta);

  // Subtle iris pupil glance (stays alive even when mouse isn't moving)
  const idleEyeX = Math.sin(elapsed * 0.95) * 0.0045;
  const idleEyeY = Math.cos(elapsed * 1.15) * 0.003;
  const eyeGlanceX = THREE.MathUtils.clamp(
    lookX * 0.008 + idleEyeX + (emotion === 'thinking' ? 0.006 : 0),
    -0.012,
    0.012
  );
  const eyeGlanceY = THREE.MathUtils.clamp(
    lookY * 0.007 + idleEyeY + (emotion === 'thinking' ? 0.007 : 0),
    -0.012,
    0.012
  );
  rig.irisL.position.set(eyeGlanceX, eyeGlanceY, 0);
  rig.irisR.position.set(eyeGlanceX, eyeGlanceY, 0);

  // 3. Natural Blinking + Warm Smiling Eyelids & Brows
  const happySquint =
    emotion === 'happy' || emotion === 'encouraging' || emotion === 'welcoming'
      ? 0.28 + Math.sin(elapsed * 1.7) * 0.055
      : 0.14;
  const upperClosed = blinkAmount * 0.92;
  const lowerClosed = Math.min(0.92, blinkAmount * 0.85 + happySquint * (1 - blinkAmount * 0.5));

  const targetUpperRot = THREE.MathUtils.lerp(-Math.PI * 0.46, 0.02, upperClosed);
  const targetLowerRot = THREE.MathUtils.lerp(Math.PI * 0.44, -0.02, lowerClosed);

  rig.eyelidUpperL.rotation.x = targetUpperRot;
  rig.eyelidUpperR.rotation.x = targetUpperRot;
  rig.eyelidLowerL.rotation.x = targetLowerRot;
  rig.eyelidLowerR.rotation.x = targetLowerRot;

  // Eyebrow emotions
  let browTilt = 0.09 + Math.sin(elapsed * 1.6) * 0.025; // warm lively default
  let browLift = 0.068 + Math.sin(elapsed * 1.6) * 0.0025;
  if (emotion === 'empathetic') {
    browTilt = -0.18;
    browLift = 0.064;
  } else if (emotion === 'thinking') {
    browTilt = 0.14;
    browLift = 0.072;
  } else if (emotion === 'encouraging' || emotion === 'happy') {
    browTilt = 0.15;
    browLift = 0.074 + Math.sin(elapsed * 1.9) * 0.0025;
  } else if (emotion === 'listening') {
    browTilt = 0.10;
    browLift = 0.071;
  }

  rig.browL.rotation.z = THREE.MathUtils.damp(rig.browL.rotation.z, Math.PI / 2 + browTilt, 8, delta);
  rig.browR.rotation.z = THREE.MathUtils.damp(
    rig.browR.rotation.z,
    Math.PI / 2 - (emotion === 'thinking' ? -browTilt * 0.4 : browTilt),
    8,
    delta
  );
  rig.browL.position.y = THREE.MathUtils.damp(rig.browL.position.y, browLift, 8, delta);
  rig.browR.position.y = THREE.MathUtils.damp(
    rig.browR.position.y,
    emotion === 'thinking' ? browLift + 0.006 : browLift,
    8,
    delta
  );

  // 4. Lip-Sync & Warm Idle Smile Kinematics
  let mouthOpen = 0;
  let smileWidth = 1.15 + Math.sin(elapsed * 1.9) * 0.05;
  if (isSpeaking) {
    // Crisp multi-harmonic syllable cadence for clear lip-sync with voice
    const rawSyllable =
      Math.abs(Math.sin(speechPhase * 13.0)) * 0.56 +
      Math.abs(Math.sin(speechPhase * 20.1 + 1.1)) * 0.32 +
      Math.abs(Math.cos(speechPhase * 7.6)) * 0.14;
    mouthOpen = THREE.MathUtils.clamp(rawSyllable, 0.12, 1.0);
    smileWidth = 0.98 + Math.sin(speechPhase * 6.4) * 0.14;
  } else if (emotion === 'thinking') {
    smileWidth = 0.98 + Math.sin(elapsed * 1.4) * 0.035;
    mouthOpen = 0.02;
  } else {
    // Gentle warm welcoming smile while waiting
    smileWidth = 1.16 + Math.sin(elapsed * 1.9) * 0.055;
    mouthOpen = 0.05 + Math.max(0, Math.sin(elapsed * 1.8)) * 0.03;
  }

  rig.lowerLip.position.y = THREE.MathUtils.damp(
    rig.lowerLip.position.y,
    -0.004 - mouthOpen * 0.03,
    18,
    delta
  );
  rig.upperLip.position.y = THREE.MathUtils.damp(
    rig.upperLip.position.y,
    0.006 + mouthOpen * 0.009,
    18,
    delta
  );
  rig.mouthGroup.scale.x = THREE.MathUtils.damp(rig.mouthGroup.scale.x, smileWidth, 10, delta);
  rig.mouthInterior.scale.y = THREE.MathUtils.damp(
    rig.mouthInterior.scale.y,
    0.08 + mouthOpen * 0.76,
    18,
    delta
  );

  // 5. Expressive Color Accents (Core, Eyes, Mic)
  if (emotion === 'encouraging') {
    mats.glowCyan.emissive.setHex(0x22d3ee);
    mats.glowCyan.emissiveIntensity = 2.1 + Math.sin(elapsed * 5) * 0.3;
  } else if (emotion === 'empathetic') {
    mats.glowCyan.emissive.setHex(0x38bdf8);
    mats.glowCyan.emissiveIntensity = 1.45;
  } else {
    mats.glowCyan.emissive.setHex(0x0ea5e9);
    mats.glowCyan.emissiveIntensity = isSpeaking ? 1.9 + mouthOpen * 0.45 : 1.75;
  }

  if (isListening) {
    mats.micTipGlow.emissive.setHex(0x10b981);
    mats.micTipGlow.emissiveIntensity = 2.4 + Math.sin(elapsed * 8) * 0.6;
  } else {
    mats.micTipGlow.emissive.setHex(0x0ea5e9);
    mats.micTipGlow.emissiveIntensity = isSpeaking ? 2.0 : 1.4;
  }

  // 6. Left Arm (Cradling Glowing 3D Holographic Document)
  const targetShoulderLZ = 0.24 + Math.sin(elapsed * 1.4) * 0.04;
  const targetShoulderLX = -0.42 + Math.sin(elapsed * 1.6) * 0.045;
  const targetElbowLX = -1.08 + Math.sin(elapsed * 1.6 + 0.5) * 0.05;
  rig.shoulderL.rotation.z = THREE.MathUtils.damp(rig.shoulderL.rotation.z, targetShoulderLZ, 6, delta);
  rig.shoulderL.rotation.x = THREE.MathUtils.damp(rig.shoulderL.rotation.x, targetShoulderLX, 6, delta);
  rig.elbowL.rotation.x = THREE.MathUtils.damp(rig.elbowL.rotation.x, targetElbowLX, 6, delta);

  // Floating 3D Holographic Document hovers gently above Left Palm
  rig.holoDocGroup.position.y = 0.41 + Math.sin(elapsed * 2.3) * 0.026;
  rig.holoDocGroup.rotation.y = -0.35 + Math.sin(elapsed * 1.15) * 0.09;
  rig.holoDocGroup.rotation.x = -0.08 + Math.cos(elapsed * 1.55) * 0.04;

  // 7. Right Arm (Always lively! Points directly at Whiteboard when explaining; waves/gestures smoothly when idle)
  let targetShoulderRZ = -0.42 - Math.sin(elapsed * 1.8) * 0.14;
  let targetShoulderRX = -0.26 + Math.cos(elapsed * 1.5) * 0.10;
  let targetElbowRX = -0.66 + Math.sin(elapsed * 2.0) * 0.15;
  let targetElbowRZ = -0.20 - Math.sin(elapsed * 1.8) * 0.11;
  let targetHandRZ = Math.sin(elapsed * 2.3) * 0.20;

  if (pointingAtBoard && (isSpeaking || emotion === 'explaining')) {
    // Point clearly toward the Interactive Whiteboard beside RoboCon!
    if (boardSide === 'viewer-left') {
      targetShoulderRZ = -1.26 - Math.sin(elapsed * 3.1) * 0.08;
      targetShoulderRX = -0.32 + Math.sin(elapsed * 2.5) * 0.06;
      targetElbowRX = -0.20 + Math.cos(elapsed * 3.1) * 0.08;
      targetElbowRZ = -0.14;
      targetHandRZ = 0.16 + Math.sin(elapsed * 4.0) * 0.09;
    } else {
      targetShoulderRZ = 0.48 + Math.sin(elapsed * 2.8) * 0.06;
      targetShoulderRX = -0.88 + Math.sin(elapsed * 2.8) * 0.06;
      targetElbowRX = -0.28 + Math.cos(elapsed * 3.1) * 0.08;
      targetElbowRZ = 0.45 + Math.sin(elapsed * 2.5) * 0.08;
      targetHandRZ = -0.16;
    }
  } else if (isSpeaking || emotion === 'explaining') {
    // Expressive open-hand teacher gestures while speaking
    targetShoulderRZ = -0.52 - Math.sin(elapsed * 3.2) * 0.14;
    targetShoulderRX = -0.46 + Math.sin(elapsed * 4.0) * 0.15;
    targetElbowRX = -0.84 + Math.cos(elapsed * 4.2) * 0.18;
    targetElbowRZ = -0.16;
    targetHandRZ = Math.sin(elapsed * 4.0) * 0.20;
  } else if (emotion === 'welcoming') {
    targetShoulderRZ = -0.68 - Math.sin(elapsed * 2.5) * 0.16;
    targetShoulderRX = -0.30 + Math.cos(elapsed * 1.8) * 0.06;
    targetElbowRX = -0.92 + Math.sin(elapsed * 2.2) * 0.10;
    targetElbowRZ = -0.24 - Math.sin(elapsed * 2.8) * 0.22;
    targetHandRZ = Math.sin(elapsed * 3.2) * 0.24;
  } else if (emotion === 'encouraging') {
    targetShoulderRZ = -0.54 - Math.sin(elapsed * 2.4) * 0.10;
    targetShoulderRX = -0.54 + Math.cos(elapsed * 2.0) * 0.08;
    targetElbowRX = -1.08 + Math.sin(elapsed * 2.5) * 0.10;
    targetElbowRZ = 0.14;
    targetHandRZ = Math.sin(elapsed * 2.5) * 0.16;
  } else if (emotion === 'thinking') {
    targetShoulderRZ = -0.22;
    targetShoulderRX = -0.52 + Math.sin(elapsed * 1.4) * 0.05;
    targetElbowRX = -1.32 + Math.cos(elapsed * 1.5) * 0.06;
    targetElbowRZ = 0.30;
    targetHandRZ = Math.sin(elapsed * 1.6) * 0.09;
  }

  rig.shoulderR.rotation.z = THREE.MathUtils.damp(rig.shoulderR.rotation.z, targetShoulderRZ, 6, delta);
  rig.shoulderR.rotation.x = THREE.MathUtils.damp(rig.shoulderR.rotation.x, targetShoulderRX, 6, delta);
  rig.elbowR.rotation.x = THREE.MathUtils.damp(rig.elbowR.rotation.x, targetElbowRX, 6, delta);
  rig.elbowR.rotation.z = THREE.MathUtils.damp(rig.elbowR.rotation.z, targetElbowRZ, 6, delta);
  rig.handR.rotation.z = THREE.MathUtils.damp(rig.handR.rotation.z, targetHandRZ, 7, delta);

  // Subtle futuristic particle orbit
  rig.ambientParticles.rotation.y = elapsed * 0.08;
}
