/**
 * Universal Video, Audio & Extracted File Utility for RoboCon
 * - Extracts keyframes + decodable WAV audio track directly from uploaded Video files in-browser
 * - Inspects Audio files & prepares base64 payloads for Gemini multimodal extraction
 * - Provides 1-click download helpers for extracted files, WAV audio, TXT, SRT captions, and JSON
 */

export interface ExtractedMediaResult {
  mediaKind: 'video' | 'audio';
  previewUrl: string;
  durationSeconds: number;
  width?: number;
  height?: number;
  keyframes: Array<{ timestampSec: number; label: string; dataUrl: string }>;
  extractedAudioBlob?: Blob;
  extractedAudioUrl?: string;
  extractedAudioBase64?: string;
  extractedAudioMime?: string;
  videoBase64?: string;
  videoMime?: string;
}

function writeString(view: DataView, offset: number, str: string) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

/**
 * Encode an AudioBuffer (mono or stereo) into a standard 16-bit PCM WAV Blob
 */
export function encodeWavFromAudioBuffer(buffer: AudioBuffer, maxDurationSec: number = 600): Blob {
  const sampleRate = Math.min(24000, buffer.sampleRate || 16000);
  const rawChannel = buffer.getChannelData(0);
  const step = Math.max(1, Math.round((buffer.sampleRate || 16000) / sampleRate));
  const maxSamples = Math.min(
    Math.floor(rawChannel.length / step),
    Math.floor(maxDurationSec * sampleRate)
  );
  const dataByteLength = maxSamples * 2;
  const wavBuffer = new ArrayBuffer(44 + dataByteLength);
  const view = new DataView(wavBuffer);

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataByteLength, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataByteLength, true);

  let offset = 44;
  for (let i = 0; i < maxSamples; i++) {
    const idx = i * step;
    let sample = rawChannel[idx] || 0;
    if (buffer.numberOfChannels > 1) {
      sample = (sample + (buffer.getChannelData(1)[idx] || 0)) * 0.5;
    }
    const clamped = Math.max(-1, Math.min(1, sample));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }

  return new Blob([wavBuffer], { type: 'audio/wav' });
}

export function blobToBase64DataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to encode blob to base64'));
    reader.readAsDataURL(blob);
  });
}

export function base64WavToBlob(base64Data: string, mimeType: string = 'audio/wav'): Blob {
  const clean = base64Data.replace(/^data:[^;]+;base64,/, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

function formatTimeStamp(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

async function captureVideoKeyframes(
  videoUrl: string,
  maxFrames: number = 4
): Promise<{
  durationSeconds: number;
  width: number;
  height: number;
  keyframes: Array<{ timestampSec: number; label: string; dataUrl: string }>;
}> {
  const video = document.createElement('video');
  video.preload = 'metadata';
  video.muted = true;
  video.playsInline = true;
  video.src = videoUrl;

  await new Promise<void>((resolve, reject) => {
    const timer = globalThis.setTimeout(() => reject(new Error('Video metadata timeout')), 12000);
    video.onloadedmetadata = () => {
      globalThis.clearTimeout(timer);
      resolve();
    };
    video.onerror = () => {
      globalThis.clearTimeout(timer);
      reject(new Error('Unable to load video metadata'));
    };
  });

  const durationSeconds = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
  const width = video.videoWidth || 640;
  const height = video.videoHeight || 360;
  const keyframes: Array<{ timestampSec: number; label: string; dataUrl: string }> = [];

  if (durationSeconds <= 0.1 || width <= 0 || height <= 0) {
    return { durationSeconds, width, height, keyframes };
  }

  const ratios = maxFrames >= 4 ? [0.1, 0.35, 0.65, 0.88] : [0.2, 0.65];
  const scale = Math.min(1, 720 / width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(160, Math.round(width * scale));
  canvas.height = Math.max(90, Math.round(height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) return { durationSeconds, width, height, keyframes };

  for (const r of ratios) {
    const targetSec = Math.min(Math.max(0.1, durationSeconds * r), Math.max(0.1, durationSeconds - 0.1));
    try {
      await new Promise<void>((resolve) => {
        const t = globalThis.setTimeout(() => resolve(), 3500);
        const onSeeked = () => {
          globalThis.clearTimeout(t);
          video.removeEventListener('seeked', onSeeked);
          resolve();
        };
        video.addEventListener('seeked', onSeeked);
        video.currentTime = targetSec;
      });
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
      keyframes.push({
        timestampSec: Math.round(targetSec),
        label: formatTimeStamp(targetSec),
        dataUrl,
      });
    } catch {
      // Skip frame if seek fails on certain codecs
    }
  }

  return { durationSeconds, width, height, keyframes };
}

export function isVideoFile(file: File): boolean {
  const ext = file.name.toLowerCase().split('.').pop() || '';
  const mime = (file.type || '').toLowerCase();
  return mime.startsWith('video/') || ['mp4', 'mov', 'mkv', 'avi', 'm4v', '3gp'].includes(ext);
}

export function isAudioFile(file: File): boolean {
  const ext = file.name.toLowerCase().split('.').pop() || '';
  const mime = (file.type || '').toLowerCase();
  return mime.startsWith('audio/') || ['mp3', 'wav', 'm4a', 'ogg', 'aac', 'flac', 'opus'].includes(ext);
}

/**
 * Process uploaded Video or Audio completely on client first (preview, duration, WAV extraction, keyframes),
 * ready to be sent to `/api/robocon/extract-media` and downloaded anytime after extraction.
 */
export async function processMediaFileClientSide(
  file: File,
  onProgress?: (pct: number, msg: string) => void
): Promise<ExtractedMediaResult> {
  const previewUrl = URL.createObjectURL(file);
  const videoMode = isVideoFile(file);

  if (videoMode) {
    onProgress?.(20, 'جاري فحص الفيديو والتقاط اللقطات والسبورات...');
    let durationSeconds = 0;
    let width = 0;
    let height = 0;
    let keyframes: Array<{ timestampSec: number; label: string; dataUrl: string }> = [];

    try {
      const meta = await captureVideoKeyframes(previewUrl, 4);
      durationSeconds = meta.durationSeconds;
      width = meta.width;
      height = meta.height;
      keyframes = meta.keyframes;
    } catch {
      // Continue cleanly
    }

    onProgress?.(55, 'جاري استخراج المسار الصوتي من الفيديو...');
    let extractedAudioBlob: Blob | undefined;
    let extractedAudioUrl: string | undefined;
    let extractedAudioBase64: string | undefined;
    let extractedAudioMime: string | undefined;

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx && file.size <= 80 * 1024 * 1024) {
        const ctx = new AudioCtx();
        const buf = await file.arrayBuffer();
        const decoded = await ctx.decodeAudioData(buf.slice(0));
        if (!durationSeconds && decoded.duration) {
          durationSeconds = decoded.duration;
        }
        extractedAudioBlob = encodeWavFromAudioBuffer(decoded, 240);
        extractedAudioUrl = URL.createObjectURL(extractedAudioBlob);
        if (extractedAudioBlob.size <= 16 * 1024 * 1024) {
          extractedAudioBase64 = await blobToBase64DataUrl(extractedAudioBlob);
          extractedAudioMime = 'audio/wav';
        }
        await ctx.close();
      }
    } catch {
      // Some video containers may not decode via AudioContext directly; server handles full video if <= 18MB
    }

    let videoBase64: string | undefined;
    if (file.size <= 16 * 1024 * 1024) {
      onProgress?.(85, 'جاري تجهيز الفيديو للتحليل الصوتي والمرئي...');
      videoBase64 = await blobToBase64DataUrl(file);
    }

    onProgress?.(100, 'تم فحص واستخراج عناصر الفيديو بنجاح');
    return {
      mediaKind: 'video',
      previewUrl,
      durationSeconds,
      width,
      height,
      keyframes,
      extractedAudioBlob,
      extractedAudioUrl,
      extractedAudioBase64,
      extractedAudioMime,
      videoBase64,
      videoMime: file.type || 'video/mp4',
    };
  }

  // Audio file
  onProgress?.(35, 'جاري فحص الملف الصوتي واستخراج خصائصه...');
  let durationSeconds = 0;
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioCtx && file.size <= 60 * 1024 * 1024) {
      const ctx = new AudioCtx();
      const buf = await file.arrayBuffer();
      const decoded = await ctx.decodeAudioData(buf.slice(0));
      durationSeconds = decoded.duration || 0;
      await ctx.close();
    }
  } catch {
    // Fallback to HTML audio element
  }

  let extractedAudioBase64: string | undefined;
  if (file.size <= 18 * 1024 * 1024) {
    onProgress?.(75, 'جاري تجهيز الصوت للتفريغ النصي...');
    extractedAudioBase64 = await blobToBase64DataUrl(file);
  }

  onProgress?.(100, 'الملف الصوتي جاهز للتفريغ والتنزيل');
  return {
    mediaKind: 'audio',
    previewUrl,
    durationSeconds,
    keyframes: [],
    extractedAudioBlob: file,
    extractedAudioUrl: previewUrl,
    extractedAudioBase64,
    extractedAudioMime: file.type || 'audio/mp3',
  };
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  globalThis.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function buildSrtBlob(transcriptText: string): Blob {
  const lines = String(transcriptText || '')
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const srtBlocks = lines.map((line, idx) => {
    const startSec = idx * 6;
    const endSec = startSec + 6;
    const fmt = (s: number) => {
      const h = Math.floor(s / 3600);
      const m = Math.floor((s % 3600) / 60);
      const sec = s % 60;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')},000`;
    };
    return `${idx + 1}\n${fmt(startSec)} --> ${fmt(endSec)}\n${line}`;
  });
  return new Blob(['\uFEFF' + srtBlocks.join('\n\n')], { type: 'text/plain;charset=utf-8' });
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(',');
  const mimeMatch = parts[0]?.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/png';
  const binary = atob(parts[1] || '');
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

/**
 * Render an SVG whiteboard diagram onto a crisp chalkboard PNG image Blob for 1-click download
 */
export async function svgStringToPngBlob(svgMarkup: string, title?: string): Promise<Blob> {
  const clean = (svgMarkup || '').trim();
  const canvas = document.createElement('canvas');
  canvas.width = 1120;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');

  // Chalkboard backdrop
  ctx.fillStyle = '#0e2923';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#63412c';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, canvas.width - 14, canvas.height - 14);

  if (title) {
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 26px Cairo, Noto Sans Arabic, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title.slice(0, 72), canvas.width / 2, 54);
  }

  const svgWithNamespace = clean.includes('xmlns=')
    ? clean
    : clean.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  const svgBlob = new Blob([svgWithNamespace], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    await new Promise<void>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 40, 74, canvas.width - 80, canvas.height - 110);
        resolve();
      };
      img.onerror = () => reject(new Error('SVG render failed'));
      img.src = svgUrl;
    });
  } finally {
    URL.revokeObjectURL(svgUrl);
  }

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('PNG encode failed'));
    }, 'image/png');
  });
}

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = String(text || '').split(/\n+/);
  const lines: string[] = [];
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/);
    let current = '';
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }
  return lines.length ? lines : ['RoboCon AI'];
}

/**
 * Export any RoboCon response or summary card as a clean, shareable PNG image
 */
export async function textCardToPngBlob(
  title: string,
  bodyText: string,
  isRTL: boolean = true
): Promise<Blob> {
  const width = 1200;
  const paddingX = 68;
  const maxTextWidth = width - paddingX * 2;

  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  if (!mCtx) throw new Error('Canvas unavailable');
  mCtx.font = '600 24px Cairo, Noto Sans Arabic, system-ui, sans-serif';
  const wrapped = wrapCanvasLines(mCtx, bodyText, maxTextWidth).slice(0, 26);

  const height = Math.max(540, 200 + wrapped.length * 40);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  // Deep slate-indigo gradient backdrop
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#08152e');
  grad.addColorStop(1, '#0f2447');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Header accent strip
  ctx.fillStyle = '#06b6d4';
  ctx.fillRect(0, 0, width, 10);

  ctx.direction = isRTL ? 'rtl' : 'ltr';
  ctx.textAlign = isRTL ? 'right' : 'left';
  const anchorX = isRTL ? width - paddingX : paddingX;

  ctx.fillStyle = '#38bdf8';
  ctx.font = '800 20px Cairo, Noto Sans Arabic, system-ui, sans-serif';
  ctx.fillText('روبوكون · RoboCon AI', anchorX, 58);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 30px Cairo, Noto Sans Arabic, system-ui, sans-serif';
  ctx.fillText((title || 'شرح روبوكون الذكي').slice(0, 75), anchorX, 106);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(paddingX, 130);
  ctx.lineTo(width - paddingX, 130);
  ctx.stroke();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 24px Cairo, Noto Sans Arabic, system-ui, sans-serif';
  wrapped.forEach((line, i) => {
    ctx.fillText(line, anchorX, 178 + i * 40);
  });

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('PNG export failed'));
    }, 'image/png');
  });
}

/**
 * Generate a real playable WebM video combining RoboCon's whiteboard/response card,
 * synced captions, optional SVG/image visual, and WAV voice audio track.
 */
export async function exportLessonAsWebmVideo(options: {
  title: string;
  text: string;
  svgMarkup?: string;
  imageUrl?: string;
  audioBlob?: Blob | null;
  isRTL?: boolean;
  onProgress?: (pct: number) => void;
}): Promise<Blob> {
  const { title, text, svgMarkup, imageUrl, audioBlob, isRTL = true, onProgress } = options;
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('متصفحك لا يدعم تسجيل الفيديو المباشر (MediaRecorder)');
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  // Optional visual overlay (SVG diagram or uploaded image)
  let visualBitmap: HTMLImageElement | null = null;
  if (svgMarkup && svgMarkup.includes('<svg')) {
    const svgFixed = svgMarkup.includes('xmlns=')
      ? svgMarkup
      : svgMarkup.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    const url = URL.createObjectURL(new Blob([svgFixed], { type: 'image/svg+xml;charset=utf-8' }));
    try {
      visualBitmap = await new Promise<HTMLImageElement | null>((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = url;
      });
    } finally {
      URL.revokeObjectURL(url);
    }
  } else if (imageUrl) {
    visualBitmap = await new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = imageUrl;
    });
  }

  // Decode optional audio track into AudioContext destination so video carries synchronized voice!
  let durationSec = Math.min(18, Math.max(5, Math.ceil((text || '').length / 32)));
  let audioCtx: AudioContext | null = null;
  let audioBufferSource: AudioBufferSourceNode | null = null;
  const stream = canvas.captureStream(24);

  if (audioBlob) {
    try {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext;
      if (Ctx) {
        audioCtx = new Ctx();
        const decoded = await audioCtx.decodeAudioData((await audioBlob.arrayBuffer()).slice(0));
        durationSec = Math.max(3, Math.min(90, decoded.duration || durationSec));
        const dest = audioCtx.createMediaStreamDestination();
        audioBufferSource = audioCtx.createBufferSource();
        audioBufferSource.buffer = decoded;
        audioBufferSource.connect(dest);
        dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
      }
    } catch {
      // Proceed with silent video cleanly if browser fails to decode audio track
    }
  }

  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
    ? 'video/webm;codecs=vp9,opus'
    : MediaRecorder.isTypeSupported('video/webm')
      ? 'video/webm'
      : '';
  const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data.size > 0) chunks.push(ev.data);
  };

  ctx.font = '600 25px Cairo, Noto Sans Arabic, system-ui, sans-serif';
  const maxBodyWidth = visualBitmap ? 620 : 1120;
  const lines = wrapCanvasLines(ctx, text, maxBodyWidth);

  const totalMs = Math.round(durationSec * 1000);
  const startTime = performance.now();

  const renderFrame = (elapsedMs: number) => {
    const progress = Math.min(1, elapsedMs / Math.max(1000, totalMs));
    onProgress?.(Math.round(progress * 95));

    // Animated gradient backdrop
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#091833');
    grad.addColorStop(1, '#0e2923');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header
    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(0, 0, canvas.width, 8);
    ctx.direction = isRTL ? 'rtl' : 'ltr';
    ctx.textAlign = isRTL ? 'right' : 'left';
    const xAnchor = isRTL ? canvas.width - 56 : 56;

    ctx.fillStyle = '#38bdf8';
    ctx.font = '800 22px Cairo, Noto Sans Arabic, system-ui, sans-serif';
    ctx.fillText('روبوكون · RoboCon Video Studio', xAnchor, 52);

    ctx.fillStyle = '#fbbf24';
    ctx.font = '800 30px Cairo, Noto Sans Arabic, system-ui, sans-serif';
    ctx.fillText((title || 'شرح روبوكون').slice(0, 62), xAnchor, 98);

    // Right or Left Chalkboard Visual
    if (visualBitmap) {
      const boxX = isRTL ? 48 : canvas.width - 560;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.fillRect(boxX, 130, 512, 460);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, 130, 512, 460);
      ctx.drawImage(visualBitmap, boxX + 14, 144, 484, 432);
    }

    // Progressive text / live subtitle reveal
    const totalChars = text.length || 1;
    const revealedChars = Math.ceil(progress * totalChars);
    let charsRemaining = revealedChars;

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 25px Cairo, Noto Sans Arabic, system-ui, sans-serif';
    const textAnchorX = visualBitmap
      ? isRTL
        ? canvas.width - 56
        : 56
      : xAnchor;

    const visibleLines = lines.slice(0, 12);
    visibleLines.forEach((line, idx) => {
      if (charsRemaining <= 0) return;
      const sliceLen = Math.min(line.length, charsRemaining);
      charsRemaining -= line.length + 1;
      ctx.fillText(line.slice(0, sliceLen), textAnchorX, 165 + idx * 42);
    });

    // Bottom progress bar
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(56, canvas.height - 34, canvas.width - 112, 8);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(56, canvas.height - 34, Math.round((canvas.width - 112) * progress), 8);
  };

  const recordedBlob = await new Promise<Blob>((resolve) => {
    recorder.onstop = () => {
      onProgress?.(100);
      resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
    };
    recorder.start(250);
    if (audioBufferSource) {
      try {
        audioBufferSource.start(0);
      } catch {
        // ignore
      }
    }

    const intervalId = globalThis.setInterval(() => {
      const elapsed = performance.now() - startTime;
      renderFrame(elapsed);
      if (elapsed >= totalMs) {
        globalThis.clearInterval(intervalId);
        try {
          audioBufferSource?.stop();
        } catch {
          // ignore
        }
        try {
          recorder.stop();
        } catch {
          // ignore
        }
      }
    }, 45);
  });

  if (audioCtx) {
    try {
      await audioCtx.close();
    } catch {
      // ignore
    }
  }
  stream.getTracks().forEach((tr) => tr.stop());
  return recordedBlob;
}
