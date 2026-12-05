import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RotateCcw, Smile, Maximize2, Minimize2, Eye } from 'lucide-react';
import {
  RoboConEmotion,
  createRoboConMaterials,
  detectSoftwareWebGL,
} from './roboconMaterials';
import {
  buildRoboConCharacter,
  updateRoboConAnimation,
} from './buildRoboConCharacter';

export type RoboConCameraPreset = 'full' | 'portrait';

interface RoboCon3DCharacterProps {
  emotion: RoboConEmotion;
  isSpeaking: boolean;
  isListening: boolean;
  pointingAtBoard?: boolean;
  boardSide?: 'viewer-left' | 'viewer-right';
  cameraPreset?: RoboConCameraPreset;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  onOverrideEmotion?: (emotion: RoboConEmotion | null) => void;
  emotionOverride?: RoboConEmotion | null;
}

const EMOTION_OPTIONS: Array<{ id: RoboConEmotion; label: string }> = [
  { id: 'welcoming', label: 'ترحيب' },
  { id: 'happy', label: 'ابتسامة' },
  { id: 'explaining', label: 'شرح' },
  { id: 'encouraging', label: 'تشجيع' },
  { id: 'thinking', label: 'تفكير' },
  { id: 'empathetic', label: 'تعاطف' },
];

const CAMERA_PRESETS: Record<
  RoboConCameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  full: {
    pos: [0.18, 1.42, 3.65],
    target: [0.06, 1.16, 0.0],
  },
  portrait: {
    pos: [0.16, 1.78, 1.95],
    target: [0.12, 1.56, 0.05],
  },
};

export const RoboCon3DCharacter: React.FC<RoboCon3DCharacterProps> = ({
  emotion,
  isSpeaking,
  isListening,
  pointingAtBoard = false,
  boardSide = 'viewer-left',
  cameraPreset = 'full',
  isExpanded = false,
  onToggleExpand,
  onOverrideEmotion,
  emotionOverride = null,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [viewMode, setViewMode] = useState<RoboConCameraPreset>(cameraPreset);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);
  const [controlsCollapsed, setControlsCollapsed] = useState<boolean>(false);

  // Live mutable refs so the WebGL scene stays mounted across React state updates
  const liveStateRef = useRef({
    emotion: emotionOverride || emotion,
    isSpeaking,
    isListening,
    pointingAtBoard,
    boardSide,
    viewMode,
    transitionActive: false,
    resetRequested: false,
  });

  liveStateRef.current.emotion = emotionOverride || emotion;
  liveStateRef.current.isSpeaking = isSpeaking;
  liveStateRef.current.isListening = isListening;
  liveStateRef.current.pointingAtBoard = pointingAtBoard;
  liveStateRef.current.boardSide = boardSide;
  if (liveStateRef.current.viewMode !== viewMode) {
    liveStateRef.current.viewMode = viewMode;
    liveStateRef.current.transitionActive = true;
  }

  useEffect(() => {
    setViewMode(cameraPreset);
  }, [cameraPreset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 260);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const handleContextRestored = () => {
      setWebglFailed(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    // Scene + Clean Futuristic Blue Background & Horizon Fog
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x061636);
    scene.fog = new THREE.FogExp2(0x061636, 0.085);

    // Studio Environment Reflections (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Camera & OrbitControls
    const initialPreset = CAMERA_PRESETS[liveStateRef.current.viewMode];
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(...initialPreset.pos);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...initialPreset.target);
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 1.35;
    controls.maxDistance = 5.4;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.update();

    const cancelPresetTransition = () => {
      liveStateRef.current.transitionActive = false;
    };
    controls.addEventListener('start', cancelPresetTransition);

    // 3-Point Warm/Cool Pixar Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x071a3f, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.0);
    keyLight.position.set(2.4, 3.8, 3.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 12;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 3.0;
    keyLight.shadow.camera.bottom = -1.0;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    // Soft Cyan Rim Backlight for futuristic silhouette separation
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.65);
    rimLight.position.set(-2.6, 2.5, -2.8);
    scene.add(rimLight);

    // Gentle Front Face Fill Light so smile & eyes always read warmly
    const faceFill = new THREE.DirectionalLight(0xe0f2fe, 0.72);
    faceFill.position.set(-1.5, 1.8, 2.8);
    scene.add(faceFill);

    // Build Procedural Materials + Full-Body RoboCon 3D Rig
    const mats = createRoboConMaterials(renderer);
    const rig = buildRoboConCharacter(mats);
    scene.add(rig.root);

    // Hologram point light synced to RoboCon's floating 3D document
    const docLight = new THREE.PointLight(0x38bdf8, 1.15, 2.4, 2);
    docLight.position.set(0.56, 1.55, 0.48);
    scene.add(docLight);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer Look Tracking
    let targetLookX = 0;
    let targetLookY = 0;
    let currentLookX = 0;
    let currentLookY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      targetLookX = THREE.MathUtils.clamp(nx, -1, 1);
      targetLookY = THREE.MathUtils.clamp(ny, -1, 1);
    };
    const handlePointerLeave = () => {
      targetLookX = 0;
      targetLookY = 0;
    };
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerleave', handlePointerLeave);

    // ResizeObserver keeps 3D viewport sharp on modal resize or stage expansion
    const handleResize = () => {
      if (!container || !renderer) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Reusable temp vectors for GC-free render loop
    const desiredCamPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    // Blink scheduler state
    let nextBlinkAt = 2.2;
    let blinkProgress = 0;
    let isBlinking = false;
    let speechPhase = 0;

    const activeRenderer = renderer;

    function afterDraw(cb: () => void) {
      const gl = activeRenderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(0.08, clock.getDelta());
      const elapsed = clock.elapsedTime;
      const live = liveStateRef.current;

      // Update organic eye blink cycle
      if (!isBlinking && elapsed >= nextBlinkAt) {
        isBlinking = true;
        blinkProgress = 0;
      }
      let blinkAmount = 0;
      if (isBlinking) {
        blinkProgress += delta * 7.2; // crisp ~0.27s natural Pixar blink
        if (blinkProgress >= Math.PI) {
          isBlinking = false;
          blinkAmount = 0;
          nextBlinkAt = elapsed + 2.5 + Math.random() * 2.6;
        } else {
          blinkAmount = Math.sin(blinkProgress);
        }
      }

      if (live.isSpeaking) {
        speechPhase += delta;
      }

      currentLookX = THREE.MathUtils.damp(currentLookX, targetLookX, 5, delta);
      currentLookY = THREE.MathUtils.damp(currentLookY, targetLookY, 5, delta);

      updateRoboConAnimation(rig, mats, {
        elapsed,
        delta,
        emotion: live.emotion,
        isSpeaking: live.isSpeaking,
        isListening: live.isListening,
        pointingAtBoard: live.pointingAtBoard,
        boardSide: live.boardSide,
        lookX: currentLookX,
        lookY: currentLookY,
        blinkAmount,
        speechPhase,
      });

      // Gentle holographic doc light shimmer
      docLight.position.y = 1.54 + Math.sin(elapsed * 2.3) * 0.025;

      // Smooth damped camera preset transitions
      if (live.transitionActive || live.resetRequested) {
        const preset = CAMERA_PRESETS[live.viewMode];
        desiredCamPos.set(...preset.pos);
        desiredTarget.set(...preset.target);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredCamPos.x, 6, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredCamPos.y, 6, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamPos.z, 6, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredTarget.x, 6, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredTarget.y, 6, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredTarget.z, 6, delta);

        if (
          camera.position.distanceTo(desiredCamPos) < 0.015 &&
          controls.target.distanceTo(desiredTarget) < 0.015
        ) {
          live.transitionActive = false;
          live.resetRequested = false;
        }
      }

      controls.update();
      activeRenderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (isSoftwareGl) {
      activeRenderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.removeEventListener('start', cancelPresetTransition);
      controls.dispose();
      rig.dispose();
      mats.dispose();
      envTarget.dispose();
      activeRenderer.dispose();
    };
  }, []);

  const currentMoodLabel =
    EMOTION_OPTIONS.find((e) => e.id === (emotionOverride || emotion))?.label || 'ودود';

  return (
    <div className="relative w-full h-full min-h-[280px] rounded-2xl overflow-hidden bg-[#061636] border border-cyan-400/35 shadow-2xl select-none">
      {/* WebGL Mount Target (kept isolated from sibling HUD controls) */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Graceful Styled Fallback if WebGL unavailable */}
      {webglFailed && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#061636] text-white p-4 text-center">
          <img
            src="/robot_original.png"
            alt="RoboCon 3D"
            className="w-36 h-36 rounded-2xl object-cover border-2 border-cyan-400/50 mb-3"
          />
          <p className="text-sm font-bold text-cyan-200">روبوكون - RoboCon (معلمك الذكي)</p>
        </div>
      )}

      {/* Minimal Top-Left Identity & Live Mood Tag (Static, No Pulsing Dots, No Backdrop-Blur) */}
      <div className="pointer-events-none absolute top-3 start-3 z-10 flex items-center gap-2 rounded-lg bg-[#040d21]/85 border border-cyan-400/30 px-2.5 py-1 text-[11px] font-bold text-cyan-100">
        <span>RoboCon 3D</span>
        <span aria-hidden="true" className="text-cyan-400/60">·</span>
        <span className="text-sky-300">
          {isListening ? 'يستمع إليك' : isSpeaking ? 'يتحدث ويحرك الشفاه' : currentMoodLabel}
        </span>
      </div>

      {/* Top-Right Expand / View Stage Button */}
      {onToggleExpand && (
        <button
          type="button"
          onClick={onToggleExpand}
          className="absolute top-3 end-3 z-10 px-2.5 py-1.5 rounded-lg bg-[#040d21]/85 hover:bg-[#0c234d] border border-cyan-400/30 text-cyan-100 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          title={isExpanded ? 'تصغير المشهد ثلاثي الأبعاد' : 'تكبير جسم روبوكون بالكامل'}
        >
          {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{isExpanded ? 'عرض مدمج' : 'تكبير 3D'}</span>
        </button>
      )}

      {/* Collapsible Bottom Control Dock (Zero Center Viewport Occlusion, Solid Translucent Surface) */}
      <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center max-w-[96%]">
        <button
          type="button"
          onClick={() => setControlsCollapsed((v) => !v)}
          className="px-2.5 py-0.5 mb-1 rounded-t-md bg-[#040d21]/90 border border-b-0 border-cyan-400/30 text-[10px] font-bold text-cyan-200 hover:text-white cursor-pointer"
        >
          {controlsCollapsed ? '▴ إظهار أدوات 3D' : '▾ إخفاء الأدوات'}
        </button>

        {!controlsCollapsed && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#040d21]/92 border border-cyan-400/30 shadow-lg">
            {/* Camera Framing Switch */}
            <button
              type="button"
              onClick={() => setViewMode('full')}
              className={`px-2 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold cursor-pointer transition-colors ${
                viewMode === 'full'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-[#0c234d] text-cyan-100 hover:bg-[#13336e]'
              }`}
            >
              جسم كامل
            </button>
            <button
              type="button"
              onClick={() => setViewMode('portrait')}
              className={`px-2 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                viewMode === 'portrait'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-[#0c234d] text-cyan-100 hover:bg-[#13336e]'
              }`}
            >
              <Eye className="w-3 h-3" />
              <span>الوجه والمستند</span>
            </button>

            <button
              type="button"
              onClick={() => {
                liveStateRef.current.resetRequested = true;
                liveStateRef.current.transitionActive = true;
              }}
              className="p-1.5 rounded-lg bg-[#0c234d] hover:bg-[#13336e] text-cyan-200 cursor-pointer"
              title="إعادة زاوية الكاميرا"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <span className="h-4 w-px bg-cyan-400/25 mx-0.5" aria-hidden="true" />

            {/* Interactive 3D Expression Selector */}
            {onOverrideEmotion && (
              <>
                <button
                  type="button"
                  onClick={() => onOverrideEmotion(null)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${
                    emotionOverride === null
                      ? 'bg-sky-500 text-slate-950'
                      : 'bg-[#0c234d] text-cyan-100 hover:bg-[#13336e]'
                  }`}
                >
                  تلقائي
                </button>
                {EMOTION_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onOverrideEmotion(opt.id)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors flex items-center gap-1 ${
                      emotionOverride === opt.id
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-[#0c234d] text-cyan-100 hover:bg-[#13336e]'
                    }`}
                  >
                    {opt.id === 'happy' && <Smile className="w-3 h-3" />}
                    <span>{opt.label}</span>
                  </button>
                ))}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
