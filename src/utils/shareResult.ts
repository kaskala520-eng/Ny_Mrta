export interface SharedResultPayload {
  v: 1;
  title: string;
  service: string;
  content: string;
  targetLang?: string;
  isRTL?: boolean;
  createdAt: string;
  truncated?: boolean;
}

const SHARE_PREFIX = 's1_';
const MAX_SHARE_CONTENT_CHARS = 10000;

function utf8ToBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUtf8(encoded: string): string {
  const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
}

export function buildPublicShareUrl(input: {
  title: string;
  service: string;
  content: string;
  targetLang?: string;
  isRTL?: boolean;
  createdAt?: string;
}): string {
  const rawContent = (input.content || '').trim();
  const isTruncated = rawContent.length > MAX_SHARE_CONTENT_CHARS;
  const safeContent = isTruncated
    ? `${rawContent.slice(0, MAX_SHARE_CONTENT_CHARS)}\n\n...`
    : rawContent;

  const payload: SharedResultPayload = {
    v: 1,
    title: (input.title || 'Meta.Ny Result').slice(0, 140),
    service: (input.service || 'service').slice(0, 40),
    content: safeContent,
    targetLang: input.targetLang ? input.targetLang.slice(0, 40) : undefined,
    isRTL: typeof input.isRTL === 'boolean' ? input.isRTL : undefined,
    createdAt: input.createdAt || new Date().toISOString(),
    truncated: isTruncated || undefined,
  };

  const encoded = SHARE_PREFIX + utf8ToBase64Url(JSON.stringify(payload));
  if (typeof window === 'undefined') {
    return `/#share=${encoded}`;
  }
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#share=${encoded}`;
}

export function parseSharedResultFromUrl(): SharedResultPayload | null {
  if (typeof window === 'undefined') return null;

  try {
    let rawToken = '';
    const hash = window.location.hash || '';
    if (hash.includes('share=')) {
      const hashParams = new URLSearchParams(hash.replace(/^#/, ''));
      rawToken = hashParams.get('share') || '';
    }
    if (!rawToken && window.location.search) {
      const queryParams = new URLSearchParams(window.location.search);
      rawToken = queryParams.get('share') || '';
    }
    if (!rawToken || !rawToken.startsWith(SHARE_PREFIX)) return null;

    const encodedPart = rawToken.slice(SHARE_PREFIX.length);
    const jsonText = base64UrlToUtf8(encodedPart);
    const parsed = JSON.parse(jsonText) as Partial<SharedResultPayload>;

    if (!parsed || typeof parsed.content !== 'string' || !parsed.title) {
      return null;
    }

    return {
      v: 1,
      title: String(parsed.title),
      service: String(parsed.service || 'service'),
      content: String(parsed.content),
      targetLang: parsed.targetLang ? String(parsed.targetLang) : undefined,
      isRTL: typeof parsed.isRTL === 'boolean' ? parsed.isRTL : undefined,
      createdAt: parsed.createdAt ? String(parsed.createdAt) : new Date().toISOString(),
      truncated: Boolean(parsed.truncated),
    };
  } catch {
    return null;
  }
}

export function clearShareParamFromUrl(): void {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    url.searchParams.delete('share');
    if (url.hash.includes('share=')) {
      url.hash = '';
    }
    window.history.replaceState(null, '', url.toString());
  } catch {
    // Ignore history error in sandboxed origins
  }
}

export interface SocialShareLinks {
  whatsapp: string;
  telegram: string;
  x: string;
  facebook: string;
  linkedin: string;
}

export function buildSocialShareLinks(
  shareUrl: string,
  title: string,
  contentPreview?: string
): SocialShareLinks {
  const snippet = (contentPreview || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 140);
  const summaryText = snippet ? `${title}\n${snippet}...` : title;

  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${summaryText}\n\n${shareUrl}`)}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(summaryText)}`,
    x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(summaryText)}&url=${encodeURIComponent(shareUrl)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
  };
}
