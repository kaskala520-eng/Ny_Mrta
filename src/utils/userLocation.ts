import { User, UserLocationInfo } from '../types';

export const USER_LOCATION_CACHE_KEY = 'metany_user_location_v1';
const LOCATION_CACHE_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours

const CURATED_ARABIC_COUNTRIES: Record<string, string> = {
  IQ: 'العراق',
  SA: 'المملكة العربية السعودية',
  EG: 'مصر',
  AE: 'الإمارات العربية المتحدة',
  JO: 'الأردن',
  KW: 'الكويت',
  QA: 'قطر',
  BH: 'البحرين',
  OM: 'عُمان',
  LB: 'لبنان',
  SY: 'سوريا',
  PS: 'فلسطين',
  YE: 'اليمن',
  MA: 'المغرب',
  DZ: 'الجزائر',
  TN: 'تونس',
  LY: 'ليبيا',
  SD: 'السودان',
  MR: 'موريتانيا',
  SO: 'الصومال',
  DJ: 'جيبوتي',
  KM: 'جزر القمر',
  TR: 'تركيا',
  IR: 'إيران',
  US: 'الولايات المتحدة',
  GB: 'المملكة المتحدة',
  DE: 'ألمانيا',
  FR: 'فرنسا',
  ES: 'إسبانيا',
  IT: 'إيطاليا',
  CA: 'كندا',
  AU: 'أستراليا',
  NL: 'هولندا',
  SE: 'السويد',
  IN: 'الهند',
  PK: 'باكستان',
  MY: 'ماليزيا',
  ID: 'إندونيسيا',
  CN: 'الصين',
  JP: 'اليابان',
  KR: 'كوريا الجنوبية',
  RU: 'روسيا',
};

const TIMEZONE_FALLBACK_MAP: Record<
  string,
  { code: string; countryEn: string; city: string; region?: string }
> = {
  'Asia/Baghdad': { code: 'IQ', countryEn: 'Iraq', city: 'Baghdad', region: 'Baghdad' },
  'Asia/Riyadh': { code: 'SA', countryEn: 'Saudi Arabia', city: 'Riyadh', region: 'Riyadh' },
  'Africa/Cairo': { code: 'EG', countryEn: 'Egypt', city: 'Cairo', region: 'Cairo' },
  'Asia/Dubai': { code: 'AE', countryEn: 'United Arab Emirates', city: 'Dubai', region: 'Dubai' },
  'Asia/Amman': { code: 'JO', countryEn: 'Jordan', city: 'Amman', region: 'Amman' },
  'Asia/Kuwait': { code: 'KW', countryEn: 'Kuwait', city: 'Kuwait City', region: 'Al Asimah' },
  'Asia/Qatar': { code: 'QA', countryEn: 'Qatar', city: 'Doha', region: 'Doha' },
  'Asia/Bahrain': { code: 'BH', countryEn: 'Bahrain', city: 'Manama', region: 'Capital' },
  'Asia/Muscat': { code: 'OM', countryEn: 'Oman', city: 'Muscat', region: 'Muscat' },
  'Asia/Beirut': { code: 'LB', countryEn: 'Lebanon', city: 'Beirut', region: 'Beirut' },
  'Asia/Damascus': { code: 'SY', countryEn: 'Syria', city: 'Damascus', region: 'Damascus' },
  'Asia/Gaza': { code: 'PS', countryEn: 'Palestine', city: 'Gaza', region: 'Gaza' },
  'Asia/Hebron': { code: 'PS', countryEn: 'Palestine', city: 'Hebron', region: 'West Bank' },
  'Asia/Jerusalem': { code: 'PS', countryEn: 'Palestine', city: 'Jerusalem', region: 'Jerusalem' },
  'Asia/Aden': { code: 'YE', countryEn: 'Yemen', city: 'Aden', region: 'Aden' },
  'Africa/Casablanca': { code: 'MA', countryEn: 'Morocco', city: 'Casablanca', region: 'Casablanca-Settat' },
  'Africa/Algiers': { code: 'DZ', countryEn: 'Algeria', city: 'Algiers', region: 'Algiers' },
  'Africa/Tunis': { code: 'TN', countryEn: 'Tunisia', city: 'Tunis', region: 'Tunis' },
  'Africa/Tripoli': { code: 'LY', countryEn: 'Libya', city: 'Tripoli', region: 'Tripoli' },
  'Africa/Khartoum': { code: 'SD', countryEn: 'Sudan', city: 'Khartoum', region: 'Khartoum' },
  'Europe/Istanbul': { code: 'TR', countryEn: 'Turkey', city: 'Istanbul', region: 'Istanbul' },
  'Asia/Tehran': { code: 'IR', countryEn: 'Iran', city: 'Tehran', region: 'Tehran' },
  'Europe/London': { code: 'GB', countryEn: 'United Kingdom', city: 'London', region: 'England' },
  'Europe/Paris': { code: 'FR', countryEn: 'France', city: 'Paris', region: 'Île-de-France' },
  'Europe/Berlin': { code: 'DE', countryEn: 'Germany', city: 'Berlin', region: 'Berlin' },
  'Europe/Madrid': { code: 'ES', countryEn: 'Spain', city: 'Madrid', region: 'Madrid' },
  'Europe/Rome': { code: 'IT', countryEn: 'Italy', city: 'Rome', region: 'Lazio' },
  'Europe/Amsterdam': { code: 'NL', countryEn: 'Netherlands', city: 'Amsterdam', region: 'North Holland' },
  'Europe/Stockholm': { code: 'SE', countryEn: 'Sweden', city: 'Stockholm', region: 'Stockholm' },
  'Europe/Moscow': { code: 'RU', countryEn: 'Russia', city: 'Moscow', region: 'Moscow' },
  'America/New_York': { code: 'US', countryEn: 'United States', city: 'New York', region: 'New York' },
  'America/Chicago': { code: 'US', countryEn: 'United States', city: 'Chicago', region: 'Illinois' },
  'America/Denver': { code: 'US', countryEn: 'United States', city: 'Denver', region: 'Colorado' },
  'America/Los_Angeles': { code: 'US', countryEn: 'United States', city: 'Los Angeles', region: 'California' },
  'America/Toronto': { code: 'CA', countryEn: 'Canada', city: 'Toronto', region: 'Ontario' },
  'Australia/Sydney': { code: 'AU', countryEn: 'Australia', city: 'Sydney', region: 'New South Wales' },
  'Asia/Kolkata': { code: 'IN', countryEn: 'India', city: 'New Delhi', region: 'Delhi' },
  'Asia/Karachi': { code: 'PK', countryEn: 'Pakistan', city: 'Karachi', region: 'Sindh' },
  'Asia/Kuala_Lumpur': { code: 'MY', countryEn: 'Malaysia', city: 'Kuala Lumpur', region: 'Kuala Lumpur' },
  'Asia/Jakarta': { code: 'ID', countryEn: 'Indonesia', city: 'Jakarta', region: 'Jakarta' },
  'Asia/Tokyo': { code: 'JP', countryEn: 'Japan', city: 'Tokyo', region: 'Tokyo' },
  'Asia/Seoul': { code: 'KR', countryEn: 'South Korea', city: 'Seoul', region: 'Seoul' },
  'Asia/Shanghai': { code: 'CN', countryEn: 'China', city: 'Shanghai', region: 'Shanghai' },
};

export function countryCodeToFlag(countryCode?: string): string {
  const code = (countryCode || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return '🌍';
  const offset = 127397;
  return String.fromCodePoint(code.charCodeAt(0) + offset, code.charCodeAt(1) + offset);
}

export function resolveArabicCountryName(countryCode?: string, fallbackName?: string): string {
  const code = (countryCode || '').trim().toUpperCase();
  if (code && CURATED_ARABIC_COUNTRIES[code]) {
    return CURATED_ARABIC_COUNTRIES[code];
  }
  if (/^[A-Z]{2}$/.test(code)) {
    try {
      if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
        const display = new Intl.DisplayNames(['ar'], { type: 'region' }).of(code);
        if (display && display !== code) return display;
      }
    } catch {
      // Ignore DisplayNames fallback
    }
  }
  return fallbackName?.trim() || code || 'غير محدد';
}

export function resolveEnglishCountryName(countryCode?: string, fallbackName?: string): string {
  const code = (countryCode || '').trim().toUpperCase();
  if (/^[A-Z]{2}$/.test(code)) {
    try {
      if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
        const display = new Intl.DisplayNames(['en'], { type: 'region' }).of(code);
        if (display && display !== code) return display;
      }
    } catch {
      // Ignore
    }
  }
  return fallbackName?.trim() || code || 'Unknown';
}

export function buildNormalizedLocationInfo(input: {
  countryCode?: string;
  countryName?: string;
  city?: string;
  region?: string;
  timezone?: string;
  source: UserLocationInfo['source'];
}): UserLocationInfo {
  const code = (input.countryCode || '').trim().toUpperCase();
  const browserTz =
    typeof Intl !== 'undefined'
      ? Intl.DateTimeFormat().resolvedOptions().timeZone || ''
      : '';
  const tz = (input.timezone || browserTz || '').trim();
  const countryAr = resolveArabicCountryName(code, input.countryName);
  const countryEn = resolveEnglishCountryName(code, input.countryName);

  return {
    country: countryEn || countryAr,
    countryAr,
    countryCode: code || 'XX',
    city: input.city?.trim() || undefined,
    region: input.region?.trim() || undefined,
    timezone: tz || undefined,
    flagEmoji: countryCodeToFlag(code),
    source: input.source,
    detectedAt: new Date().toISOString(),
  };
}

export function detectTimezoneLocationFallback(): UserLocationInfo {
  let tz = '';
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    tz = '';
  }

  if (tz && TIMEZONE_FALLBACK_MAP[tz]) {
    const mapped = TIMEZONE_FALLBACK_MAP[tz];
    return buildNormalizedLocationInfo({
      countryCode: mapped.code,
      countryName: mapped.countryEn,
      city: mapped.city,
      region: mapped.region,
      timezone: tz,
      source: 'timezone_locale',
    });
  }

  // Try navigator.language region code e.g. ar-IQ, en-GB
  let langRegion = '';
  try {
    const lang = typeof navigator !== 'undefined' ? navigator.language : '';
    const match = lang.match(/[-_]([A-Za-z]{2})$/);
    if (match) langRegion = match[1].toUpperCase();
  } catch {
    langRegion = '';
  }

  const cityFromTz = tz.includes('/') ? tz.split('/').pop()?.replace(/_/g, ' ') : undefined;
  return buildNormalizedLocationInfo({
    countryCode: langRegion || 'XX',
    countryName: langRegion ? resolveEnglishCountryName(langRegion) : 'Unknown',
    city: cityFromTz,
    timezone: tz,
    source: 'timezone_locale',
  });
}

export function getCachedUserLocationSync(): UserLocationInfo | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(USER_LOCATION_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserLocationInfo;
    if (!parsed || !parsed.countryCode || parsed.countryCode === 'XX') return null;
    const age = Date.now() - new Date(parsed.detectedAt || 0).getTime();
    if (!Number.isFinite(age) || age > LOCATION_CACHE_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function fetchWithTimeout(url: string, ms: number = 3500): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

let inflightDetection: Promise<UserLocationInfo> | null = null;

/**
 * Passively and automatically detects the user's country & city via:
 * 1) Express / Edge server proxy headers (`/api/client-location`)
 * 2) Multi-provider CORS-enabled HTTPS IP Geolocation APIs (`ipwho.is` -> `ipapi.co` -> `api.country.is`)
 * 3) Deterministic browser IANA Timezone + Locale fallback
 */
export async function detectUserLocation(forceRefresh: boolean = false): Promise<UserLocationInfo> {
  if (!forceRefresh) {
    const cached = getCachedUserLocationSync();
    if (cached) return cached;
  }

  if (inflightDetection) return inflightDetection;

  inflightDetection = (async () => {
    try {
      // 1. Check server / edge CDN headers when running behind Node/Cloud Run/Vercel
      try {
        const srvResp = await fetchWithTimeout('/api/client-location', 2200);
        const ct = srvResp.headers.get('content-type') || '';
        if (srvResp.ok && ct.includes('application/json')) {
          const data = await srvResp.json();
          if (data?.success && data?.countryCode && /^[A-Za-z]{2}$/.test(data.countryCode)) {
            const loc = buildNormalizedLocationInfo({
              countryCode: data.countryCode,
              countryName: data.country,
              city: data.city,
              region: data.region,
              timezone: data.timezone,
              source: 'server_headers',
            });
            saveCachedLocation(loc);
            return loc;
          }
        }
      } catch {
        // Static deploy or offline — proceed to client IP geolocation
      }

      // 2. Primary client IP geolocation: ipwho.is (HTTPS, CORS, free)
      try {
        const resp = await fetchWithTimeout('https://ipwho.is/?fields=success,country,country_code,region,city,timezone', 3500);
        if (resp.ok) {
          const data = await resp.json();
          if (data?.success && data?.country_code) {
            const loc = buildNormalizedLocationInfo({
              countryCode: data.country_code,
              countryName: data.country,
              city: data.city,
              region: data.region,
              timezone: data.timezone?.id,
              source: 'ip_api',
            });
            saveCachedLocation(loc);
            return loc;
          }
        }
      } catch {
        // Continue to next IP provider
      }

      // 3. Secondary client IP geolocation: ipapi.co
      try {
        const resp = await fetchWithTimeout('https://ipapi.co/json/', 3500);
        if (resp.ok) {
          const data = await resp.json();
          if (data?.country_code && !data?.error) {
            const loc = buildNormalizedLocationInfo({
              countryCode: data.country_code,
              countryName: data.country_name,
              city: data.city,
              region: data.region,
              timezone: data.timezone,
              source: 'ip_api',
            });
            saveCachedLocation(loc);
            return loc;
          }
        }
      } catch {
        // Continue to next IP provider
      }

      // 4. Tertiary minimal ISO country fallback: api.country.is
      try {
        const resp = await fetchWithTimeout('https://api.country.is/', 3000);
        if (resp.ok) {
          const data = await resp.json();
          if (data?.country && /^[A-Za-z]{2}$/.test(data.country)) {
            const tzFallback = detectTimezoneLocationFallback();
            const loc = buildNormalizedLocationInfo({
              countryCode: data.country,
              city: tzFallback.countryCode === data.country.toUpperCase() ? tzFallback.city : undefined,
              timezone: tzFallback.timezone,
              source: 'ip_api',
            });
            saveCachedLocation(loc);
            return loc;
          }
        }
      } catch {
        // Offline / blocked network -> deterministic timezone fallback
      }

      // 5. Offline deterministic timezone & locale fallback
      const fallback = detectTimezoneLocationFallback();
      if (fallback.countryCode !== 'XX') {
        saveCachedLocation(fallback);
      }
      return fallback;
    } finally {
      inflightDetection = null;
    }
  })();

  return inflightDetection;
}

function saveCachedLocation(loc: UserLocationInfo): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(USER_LOCATION_CACHE_KEY, JSON.stringify(loc));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function formatUserLocationDisplay(
  target: Pick<User, 'country' | 'countryCode' | 'city' | 'region' | 'location'>,
  isRTL: boolean
): {
  flag: string;
  countryCode: string;
  countryLabel: string;
  cityLabel: string;
  fullLabel: string;
  hasLocation: boolean;
} {
  const code = (target.countryCode || target.location?.countryCode || '').toUpperCase();
  const hasRealCode = /^[A-Z]{2}$/.test(code) && code !== 'XX';
  const flag = target.location?.flagEmoji || countryCodeToFlag(code);
  const countryLabel = isRTL
    ? resolveArabicCountryName(code, target.country || target.location?.countryAr || target.location?.country)
    : resolveEnglishCountryName(code, target.country || target.location?.country);
  const cityLabel = (target.city || target.location?.city || target.region || target.location?.region || '').trim();
  const hasLocation = hasRealCode || Boolean(target.country || target.location?.country);

  const fullLabel = !hasLocation
    ? isRTL
      ? 'غير محدد'
      : 'Unknown'
    : cityLabel
    ? `${flag} ${countryLabel} · ${cityLabel}`
    : `${flag} ${countryLabel}`;

  return {
    flag,
    countryCode: code || 'XX',
    countryLabel: hasLocation ? countryLabel : isRTL ? 'غير محدد' : 'Unknown',
    cityLabel,
    fullLabel,
    hasLocation,
  };
}
