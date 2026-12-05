import { PublicStudyPartner, StudyPartnerPrefs, StudyProfile, User } from '../types';
import { SupportedLanguage } from '../i18n/translations';

export interface StudyCountrySpec {
  code: string;
  nameAr: string;
  nameEn: string;
  gradesAr: string[];
  gradesEn: string[];
}

export const STUDY_COUNTRIES: StudyCountrySpec[] = [
  {
    code: 'IQ',
    nameAr: 'العراق',
    nameEn: 'Iraq',
    gradesAr: [
      'الأول الابتدائي',
      'الثاني الابتدائي',
      'الثالث الابتدائي',
      'الرابع الابتدائي',
      'الخامس الابتدائي',
      'السادس الابتدائي',
      'الأول المتوسط',
      'الثاني المتوسط',
      'الثالث المتوسط',
      'الرابع الإعدادي',
      'الخامس الإعدادي',
      'السادس الإعدادي',
      'جامعة',
    ],
    gradesEn: [
      '1st Primary',
      '2nd Primary',
      '3rd Primary',
      '4th Primary',
      '5th Primary',
      '6th Primary',
      '1st Intermediate',
      '2nd Intermediate',
      '3rd Intermediate',
      '4th Preparatory',
      '5th Preparatory',
      '6th Preparatory',
      'University',
    ],
  },
  {
    code: 'SY',
    nameAr: 'سوريا',
    nameEn: 'Syria',
    gradesAr: [
      'الصف الأول الأساسي',
      'الصف الثاني الأساسي',
      'الصف الثالث الأساسي',
      'الصف الرابع الأساسي',
      'الصف الخامس الأساسي',
      'الصف السادس الأساسي',
      'الصف السابع الأساسي',
      'الصف الثامن الأساسي',
      'الصف التاسع الأساسي (شهادة التعليم الأساسي)',
      'الأول الثانوي (عاشر)',
      'الثاني الثانوي (حادي عشر)',
      'الثالث الثانوي (بكالوريا)',
      'جامعة',
    ],
    gradesEn: [
      'Grade 1 Basic',
      'Grade 2 Basic',
      'Grade 3 Basic',
      'Grade 4 Basic',
      'Grade 5 Basic',
      'Grade 6 Basic',
      'Grade 7 Basic',
      'Grade 8 Basic',
      'Grade 9 Basic',
      '1st Secondary (Grade 10)',
      '2nd Secondary (Grade 11)',
      '3rd Secondary (Baccalaureate)',
      'University',
    ],
  },
  {
    code: 'JO',
    nameAr: 'الأردن',
    nameEn: 'Jordan',
    gradesAr: [
      'الصف الأول',
      'الصف الثاني',
      'الصف الثالث',
      'الصف الرابع',
      'الصف الخامس',
      'الصف السادس',
      'الصف السابع',
      'الصف الثامن',
      'الصف التاسع',
      'الصف العاشر',
      'الأول الثانوي',
      'الثاني الثانوي (التوجيهي)',
      'جامعة',
    ],
    gradesEn: [
      'Grade 1',
      'Grade 2',
      'Grade 3',
      'Grade 4',
      'Grade 5',
      'Grade 6',
      'Grade 7',
      'Grade 8',
      'Grade 9',
      'Grade 10',
      '1st Secondary (Grade 11)',
      '2nd Secondary (Tawjihi)',
      'University',
    ],
  },
  {
    code: 'EG',
    nameAr: 'مصر',
    nameEn: 'Egypt',
    gradesAr: [
      'الأول الابتدائي',
      'الثاني الابتدائي',
      'الثالث الابتدائي',
      'الرابع الابتدائي',
      'الخامس الابتدائي',
      'السادس الابتدائي',
      'الأول الإعدادي',
      'الثاني الإعدادي',
      'الثالث الإعدادي (الشهادة الإعدادية)',
      'الأول الثانوي',
      'الثاني الثانوي',
      'الثالث الثانوي (ثانوية عامة)',
      'جامعة',
    ],
    gradesEn: [
      'Primary 1',
      'Primary 2',
      'Primary 3',
      'Primary 4',
      'Primary 5',
      'Primary 6',
      'Preparatory 1',
      'Preparatory 2',
      'Preparatory 3',
      'Secondary 1',
      'Secondary 2',
      'Secondary 3 (Thanaweya Amma)',
      'University',
    ],
  },
  {
    code: 'SA',
    nameAr: 'السعودية',
    nameEn: 'Saudi Arabia',
    gradesAr: [
      'الأول الابتدائي',
      'الثاني الابتدائي',
      'الثالث الابتدائي',
      'الرابع الابتدائي',
      'الخامس الابتدائي',
      'السادس الابتدائي',
      'الأول المتوسط',
      'الثاني المتوسط',
      'الثالث المتوسط',
      'الأول الثانوي',
      'الثاني الثانوي',
      'الثالث الثانوي',
      'جامعة',
    ],
    gradesEn: [
      '1st Elementary',
      '2nd Elementary',
      '3rd Elementary',
      '4th Elementary',
      '5th Elementary',
      '6th Elementary',
      '1st Intermediate',
      '2nd Intermediate',
      '3rd Intermediate',
      '1st High School',
      '2nd High School',
      '3rd High School',
      'University',
    ],
  },
  {
    code: 'AE',
    nameAr: 'الإمارات',
    nameEn: 'United Arab Emirates',
    gradesAr: [
      'الصف الأول (الحلقة الأولى)',
      'الصف الثاني (الحلقة الأولى)',
      'الصف الثالث (الحلقة الأولى)',
      'الصف الرابع (الحلقة الأولى)',
      'الصف الخامس (الحلقة الأولى)',
      'الصف السادس (الحلقة الثانية)',
      'الصف السابع (الحلقة الثانية)',
      'الصف الثامن (الحلقة الثانية)',
      'الصف التاسع (الحلقة الثالثة)',
      'الصف العاشر (الحلقة الثالثة)',
      'الصف الحادي عشر (الحلقة الثالثة)',
      'الصف الثاني عشر (الثانوية)',
      'جامعة',
    ],
    gradesEn: [
      'Grade 1 (Cycle 1)',
      'Grade 2 (Cycle 1)',
      'Grade 3 (Cycle 1)',
      'Grade 4 (Cycle 1)',
      'Grade 5 (Cycle 1)',
      'Grade 6 (Cycle 2)',
      'Grade 7 (Cycle 2)',
      'Grade 8 (Cycle 2)',
      'Grade 9 (Cycle 3)',
      'Grade 10 (Cycle 3)',
      'Grade 11 (Cycle 3)',
      'Grade 12 (Senior High)',
      'University',
    ],
  },
  {
    code: 'TR',
    nameAr: 'تركيا',
    nameEn: 'Turkey',
    gradesAr: [
      'الابتدائي — الصف 1 (İlkokul 1)',
      'الابتدائي — الصف 2 (İlkokul 2)',
      'الابتدائي — الصف 3 (İlkokul 3)',
      'الابتدائي — الصف 4 (İlkokul 4)',
      'المتوسط — الصف 5 (Ortaokul 5)',
      'المتوسط — الصف 6 (Ortaokul 6)',
      'المتوسط — الصف 7 (Ortaokul 7)',
      'المتوسط — الصف 8 (Ortaokul 8)',
      'الثانوي — الصف 9 (Lise 9)',
      'الثانوي — الصف 10 (Lise 10)',
      'الثانوي — الصف 11 (Lise 11)',
      'الثانوي — الصف 12 (Lise 12 / YKS)',
      'جامعة (Üniversite)',
    ],
    gradesEn: [
      'İlkokul Grade 1 (Primary 1)',
      'İlkokul Grade 2 (Primary 2)',
      'İlkokul Grade 3 (Primary 3)',
      'İlkokul Grade 4 (Primary 4)',
      'Ortaokul Grade 5 (Middle 5)',
      'Ortaokul Grade 6 (Middle 6)',
      'Ortaokul Grade 7 (Middle 7)',
      'Ortaokul Grade 8 (Middle 8)',
      'Lise Grade 9 (High School 9)',
      'Lise Grade 10 (High School 10)',
      'Lise Grade 11 (High School 11)',
      'Lise Grade 12 (High School 12 / YKS)',
      'Üniversite (University)',
    ],
  },
  {
    code: 'US',
    nameAr: 'أمريكا',
    nameEn: 'United States',
    gradesAr: [
      'الابتدائي — الصف 1 (Elementary 1st Grade)',
      'الابتدائي — الصف 2 (Elementary 2nd Grade)',
      'الابتدائي — الصف 3 (Elementary 3rd Grade)',
      'الابتدائي — الصف 4 (Elementary 4th Grade)',
      'الابتدائي — الصف 5 (Elementary 5th Grade)',
      'المتوسط — الصف 6 (Middle School 6th)',
      'المتوسط — الصف 7 (Middle School 7th)',
      'المتوسط — الصف 8 (Middle School 8th)',
      'الثانوي — الصف 9 (Freshman)',
      'الثانوي — الصف 10 (Sophomore)',
      'الثانوي — الصف 11 (Junior)',
      'الثانوي — الصف 12 (Senior)',
      'جامعة / كلية (University / College)',
    ],
    gradesEn: [
      'Elementary — Grade 1',
      'Elementary — Grade 2',
      'Elementary — Grade 3',
      'Elementary — Grade 4',
      'Elementary — Grade 5',
      'Middle School — Grade 6',
      'Middle School — Grade 7',
      'Middle School — Grade 8',
      'High School — Grade 9 (Freshman)',
      'High School — Grade 10 (Sophomore)',
      'High School — Grade 11 (Junior)',
      'High School — Grade 12 (Senior)',
      'University / College',
    ],
  },
  {
    code: 'OTHER',
    nameAr: 'أي بلد آخر',
    nameEn: 'Other Country',
    gradesAr: [
      'الصف الأول الابتدائي',
      'الصف الثاني الابتدائي',
      'الصف الثالث الابتدائي',
      'الصف الرابع الابتدائي',
      'الصف الخامس الابتدائي',
      'الصف السادس الابتدائي',
      'الصف السابع (المتوسط)',
      'الصف الثامن (المتوسط)',
      'الصف التاسع (المتوسط)',
      'الصف العاشر (الثانوي)',
      'الصف الحادي عشر (الثانوي)',
      'الصف الثاني عشر (الثانوي)',
      'جامعة',
    ],
    gradesEn: [
      'Primary — Grade 1',
      'Primary — Grade 2',
      'Primary — Grade 3',
      'Primary — Grade 4',
      'Primary — Grade 5',
      'Primary — Grade 6',
      'Middle — Grade 7',
      'Middle — Grade 8',
      'Middle — Grade 9',
      'High School — Grade 10',
      'High School — Grade 11',
      'High School — Grade 12',
      'University',
    ],
  },
];

export interface LocalizedGradeOption {
  index: number;
  value: string; // canonical key e.g. 'IQ::11' or Arabic grade label stored canonically
  labelAr: string;
  labelEn: string;
}

export function getCountryByCode(code?: string): StudyCountrySpec {
  const clean = (code || '').trim().toUpperCase();
  return STUDY_COUNTRIES.find((c) => c.code === clean) || STUDY_COUNTRIES[0];
}

export function getGradesForCountry(countryCode: string): LocalizedGradeOption[] {
  const spec = getCountryByCode(countryCode);
  return spec.gradesAr.map((labelAr, idx) => ({
    index: idx,
    value: labelAr,
    labelAr,
    labelEn: spec.gradesEn[idx] || labelAr,
  }));
}

export function formatStudyCountryName(countryCodeOrName: string, isArabic: boolean): string {
  const clean = (countryCodeOrName || '').trim();
  const byCode = STUDY_COUNTRIES.find(
    (c) => c.code.toUpperCase() === clean.toUpperCase() || c.nameAr === clean || c.nameEn.toLowerCase() === clean.toLowerCase()
  );
  if (byCode) {
    return isArabic ? byCode.nameAr : byCode.nameEn;
  }
  return clean || (isArabic ? 'غير محدد' : 'Not set');
}

export function formatStudyGradeLabel(countryCodeOrName: string, gradeValue: string, isArabic: boolean): string {
  const spec = STUDY_COUNTRIES.find(
    (c) =>
      c.code.toUpperCase() === (countryCodeOrName || '').trim().toUpperCase() ||
      c.nameAr === countryCodeOrName ||
      c.nameEn.toLowerCase() === (countryCodeOrName || '').trim().toLowerCase()
  );
  if (!spec) return gradeValue;
  const idxAr = spec.gradesAr.indexOf(gradeValue);
  if (idxAr >= 0) return isArabic ? spec.gradesAr[idxAr] : spec.gradesEn[idxAr] || gradeValue;
  const idxEn = spec.gradesEn.indexOf(gradeValue);
  if (idxEn >= 0) return isArabic ? spec.gradesAr[idxEn] || gradeValue : spec.gradesEn[idxEn];
  return gradeValue;
}

/**
 * Determine canonical stage index (0..12) so cross-country equivalent grades also stay normalized
 */
export function normalizeGradeIndex(countryCode: string, gradeValue: string): number {
  const spec = getCountryByCode(countryCode);
  const idxAr = spec.gradesAr.indexOf(gradeValue);
  if (idxAr >= 0) return idxAr;
  const idxEn = spec.gradesEn.indexOf(gradeValue);
  if (idxEn >= 0) return idxEn;
  for (const c of STUDY_COUNTRIES) {
    const a = c.gradesAr.indexOf(gradeValue);
    if (a >= 0) return a;
    const e = c.gradesEn.indexOf(gradeValue);
    if (e >= 0) return e;
  }
  return -1;
}

export function validateAgeVsStudyStage(
  countryCode: string,
  age: number,
  gradeValue: string,
  isArabic: boolean
): string | null {
  const cleanAge = Number(age);
  if (!Number.isFinite(cleanAge) || cleanAge < 5 || cleanAge > 80) {
    return isArabic
      ? 'تنبيه: يرجى إدخال عمر دراسي منطقي بين 5 و 80 سنة.'
      : 'Warning: Please enter a valid age between 5 and 80 years.';
  }

  let idx = normalizeGradeIndex(countryCode, gradeValue);
  const low = String(gradeValue || '').toLowerCase();
  if (idx < 0) {
    if (/جامع|كلي|university|college|bachelor|master|phd|üniversite/.test(low)) idx = 12;
    else if (/ثانوي|توجيهي|بكالوريا|إعدادي|high|senior|junior|lise|secondary|12|11|10/.test(low)) idx = 10;
    else if (/متوسط|ortaokul|middle|preparatory|7|8|9/.test(low)) idx = 7;
    else if (/ابتدائي|أساسي|primary|elementary|ilkokul|1|2|3|4|5|6/.test(low)) idx = 2;
  }
  if (idx < 0) return null;

  const gradeLabel = formatStudyGradeLabel(countryCode, gradeValue, isArabic);

  // Primary grades 1..6 (expected ~6-14)
  if (idx <= 5 && cleanAge > 15) {
    return isArabic
      ? `تنبيه: عمرك (${cleanAge} سنة) لا يطابق المرحلة الابتدائية (${gradeLabel})؛ المرحلة الابتدائية عادة للأعمار من 6 إلى 13 سنة.`
      : `Warning: Your age (${cleanAge}) does not match primary school (${gradeLabel}), which is normally for ages 6–13.`;
  }
  // Intermediate / Middle 7..9 (expected ~11-18)
  if (idx >= 6 && idx <= 8 && (cleanAge < 10 || cleanAge > 19)) {
    return isArabic
      ? `تنبيه: عمرك (${cleanAge} سنة) لا يطابق المرحلة المتوسطة/الإعدادية (${gradeLabel})؛ هذه المرحلة عادة للأعمار من 12 إلى 16 سنة.`
      : `Warning: Your age (${cleanAge}) does not match middle school (${gradeLabel}), which is normally for ages 12–16.`;
  }
  // High / Preparatory 10..12 (expected ~14-22)
  if (idx >= 9 && idx <= 11 && (cleanAge < 13 || cleanAge > 23)) {
    return isArabic
      ? `تنبيه: عمرك (${cleanAge} سنة) لا يطابق المرحلة الثانوية/الإعدادية (${gradeLabel})؛ هذه المرحلة عادة للأعمار من 15 إلى 19 سنة.`
      : `Warning: Your age (${cleanAge}) does not match high school (${gradeLabel}), which is normally for ages 15–19.`;
  }
  // University (expected >= 17)
  if (idx >= 12 && cleanAge < 17) {
    return isArabic
      ? `تنبيه: عمرك (${cleanAge} سنة) لا يطابق المرحلة الجامعية (${gradeLabel})؛ المرحلة الجامعية تتطلب عادةً عمراً من 17 سنة فما فوق.`
      : `Warning: Your age (${cleanAge}) does not match university stage (${gradeLabel}), which normally requires age 17 or older.`;
  }

  return null;
}

/**
 * Curated public study partner directory (NO private fields like email/phone/address)
 */
export const CURATED_PUBLIC_STUDY_PEERS: PublicStudyPartner[] = [
  { id: 'peer_iq_1', name: 'زهراء الكاظمي', age: 17, country: 'IQ', grade: 'السادس الإعدادي', gender: 'female' },
  { id: 'peer_iq_2', name: 'علي الحيدري', age: 18, country: 'IQ', grade: 'السادس الإعدادي', gender: 'male' },
  { id: 'peer_iq_3', name: 'مريم البصري', age: 15, country: 'IQ', grade: 'الثالث المتوسط', gender: 'female' },
  { id: 'peer_iq_4', name: 'حسين الربيعي', age: 14, country: 'IQ', grade: 'الثاني المتوسط', gender: 'male' },
  { id: 'peer_iq_5', name: 'نور الهدى الدليمي', age: 20, country: 'IQ', grade: 'جامعة', gender: 'female' },
  { id: 'peer_iq_6', name: 'يوسف العزاوي', age: 21, country: 'IQ', grade: 'جامعة', gender: 'male' },
  { id: 'peer_eg_1', name: 'سلمى المنصوري', age: 17, country: 'EG', grade: 'الثالث الثانوي (ثانوية عامة)', gender: 'female' },
  { id: 'peer_eg_2', name: 'عمر الشافعي', age: 18, country: 'EG', grade: 'الثالث الثانوي (ثانوية عامة)', gender: 'male' },
  { id: 'peer_eg_3', name: 'ندى فاروق', age: 20, country: 'EG', grade: 'جامعة', gender: 'female' },
  { id: 'peer_sa_1', name: 'لينا القحطاني', age: 16, country: 'SA', grade: 'الثاني الثانوي', gender: 'female' },
  { id: 'peer_sa_2', name: 'فيصل الغامدي', age: 17, country: 'SA', grade: 'الثالث الثانوي', gender: 'male' },
  { id: 'peer_sy_1', name: 'شام الدمشقي', age: 18, country: 'SY', grade: 'الثالث الثانوي (بكالوريا)', gender: 'female' },
  { id: 'peer_sy_2', name: 'طارق الحلبي', age: 15, country: 'SY', grade: 'الصف التاسع الأساسي (شهادة التعليم الأساسي)', gender: 'male' },
  { id: 'peer_jo_1', name: 'رغد العمايرة', age: 18, country: 'JO', grade: 'الثاني الثانوي (التوجيهي)', gender: 'female' },
  { id: 'peer_ae_1', name: 'حمدان المزروعي', age: 17, country: 'AE', grade: 'الصف الثاني عشر (الثانوية)', gender: 'male' },
  { id: 'peer_tr_1', name: 'Elif Yılmaz', age: 17, country: 'TR', grade: 'الثانوي — الصف 12 (Lise 12 / YKS)', gender: 'female' },
  { id: 'peer_us_1', name: 'Daniel Carter', age: 19, country: 'US', grade: 'جامعة / كلية (University / College)', gender: 'male' },
  { id: 'peer_us_2', name: 'Sophia Brooks', age: 16, country: 'US', grade: 'الثانوي — الصف 11 (Junior)', gender: 'female' },
];

export function matchStudyPartners(params: {
  currentUserId?: string | null;
  myProfile: StudyProfile;
  prefs: StudyPartnerPrefs;
  extraPublicPool?: PublicStudyPartner[];
}): PublicStudyPartner[] {
  const { currentUserId, myProfile, prefs, extraPublicPool = [] } = params;
  const combined = [...extraPublicPool, ...CURATED_PUBLIC_STUDY_PEERS];
  const seen = new Set<string>();
  const myGradeIdx = normalizeGradeIndex(myProfile.country, myProfile.grade);

  const filtered: PublicStudyPartner[] = [];
  for (const item of combined) {
    if (!item || !item.id || item.id === currentUserId || seen.has(item.id)) continue;
    seen.add(item.id);

    // Gender preference filter
    if (prefs.preferredPartnerGender !== 'any' && item.gender !== prefs.preferredPartnerGender) {
      continue;
    }

    // Grade scope filter
    if (prefs.matchScope === 'same_grade') {
      const peerIdx = normalizeGradeIndex(item.country, item.grade);
      const exactSameText = item.grade === myProfile.grade;
      const sameStageIdx = myGradeIdx >= 0 && peerIdx >= 0 && myGradeIdx === peerIdx;
      if (!exactSameText && !sameStageIdx) {
        continue;
      }
    }

    // Return ONLY strictly non-private fields!
    filtered.push({
      id: item.id,
      name: item.name,
      age: item.age,
      country: item.country,
      grade: item.grade,
      gender: item.gender,
      isRegisteredUser: Boolean(item.isRegisteredUser),
      isOnline: Boolean(item.isOnline),
    });
  }

  // Prioritize online / registered users, same country, then closest age
  return filtered.sort((a, b) => {
    const regA = a.isRegisteredUser ? 0 : 1;
    const regB = b.isRegisteredUser ? 0 : 1;
    if (regA !== regB) return regA - regB;
    const onlineA = a.isOnline ? 0 : 1;
    const onlineB = b.isOnline ? 0 : 1;
    if (onlineA !== onlineB) return onlineA - onlineB;
    const sameCountryA = a.country === myProfile.country ? 0 : 1;
    const sameCountryB = b.country === myProfile.country ? 0 : 1;
    if (sameCountryA !== sameCountryB) return sameCountryA - sameCountryB;
    return Math.abs(a.age - myProfile.age) - Math.abs(b.age - myProfile.age);
  });
}

export function getStudyRoomId(userIdA: string, userIdB: string): string {
  const cleanA = String(userIdA || '').trim();
  const cleanB = String(userIdB || '').trim();
  if (!cleanA || !cleanB) return 'study_lounge';
  return [cleanA, cleanB].sort().join('__');
}

export function extractPublicPeersFromRegisteredUsers(users: User[]): PublicStudyPartner[] {
  const out: PublicStudyPartner[] = [];
  for (const u of users) {
    if (!u || !u.studyProfile || !u.studyProfile.grade || !u.studyPartnerPrefs?.gender) continue;
    out.push({
      id: u.id,
      name: u.name,
      age: u.studyProfile.age,
      country: u.studyProfile.country,
      grade: u.studyProfile.grade,
      gender: u.studyPartnerPrefs.gender,
      isRegisteredUser: true,
    });
  }
  return out;
}

/**
 * Detect explicit user request inside chat to switch RoboCon conversation language
 * e.g. "تكلم معي بالعربي", "speak with me in English", "speak in French"
 */
export function detectRequestedChatLanguage(message: string): string | null {
  const clean = String(message || '').trim().toLowerCase();
  if (!clean) return null;

  const hasSwitchIntent =
    /(?:تكلم|احكي|احجي|رد|جاوب|تحدث|اكتب)\s*(?:معي|ليا|لي|وياي)?\s*(?:بال|بـ|في|بلغة)?|speak\s*(?:with\s*me|to\s*me)?\s*in|talk\s*(?:to\s*me)?\s*in|reply\s*in|respond\s*in|answer\s*in|switch\s*(?:language\s*)?to|use\s+(?:the\s+)?[a-z]+\s+language/i.test(
      clean
    );

  if (!hasSwitchIntent) return null;

  const rules: Array<{ code: string; pattern: RegExp }> = [
    { code: 'ar', pattern: /(?:عربي|العربية|عربى|arabic)/i },
    { code: 'en', pattern: /(?:انكليزي|إنجليزي|انجليزي|الإنكليزية|الإنجليزية|english)/i },
    { code: 'fr', pattern: /(?:فرنسي|الفرنسية|french|français)/i },
    { code: 'es', pattern: /(?:اسباني|إسباني|الإسبانية|spanish|español)/i },
    { code: 'de', pattern: /(?:الماني|ألماني|الألمانية|german|deutsch)/i },
    { code: 'tr', pattern: /(?:تركي|التركية|turkish|türkçe)/i },
    { code: 'ku', pattern: /(?:كردي|الكردية|kurdish|kurdî|کوردی)/i },
    { code: 'fa', pattern: /(?:فارسي|الفارسية|persian|farsi)/i },
    { code: 'ru', pattern: /(?:روسي|الروسية|russian)/i },
    { code: 'it', pattern: /(?:ايطالي|إيطالي|الإيطالية|italian)/i },
    { code: 'ja', pattern: /(?:ياباني|اليابانية|japanese)/i },
    { code: 'ko', pattern: /(?:كوري|الكورية|korean)/i },
    { code: 'zh-CN', pattern: /(?:صيني|الصينية|chinese|mandarin)/i },
    { code: 'hi', pattern: /(?:هندي|الهندية|hindi)/i },
    { code: 'pt', pattern: /(?:برتغالي|البرتغالية|portuguese)/i },
  ];

  for (const r of rules) {
    if (r.pattern.test(clean)) return r.code;
  }

  return null;
}

/**
 * Map detected ISO country code to initial default Meta.Ny language
 */
export function countryCodeToSiteLanguage(countryCode?: string): SupportedLanguage | null {
  const code = (countryCode || '').trim().toUpperCase();
  if (!code || code === 'XX') return null;

  const arabCountries = new Set([
    'IQ', 'SA', 'EG', 'SY', 'JO', 'AE', 'LB', 'KW', 'QA', 'BH', 'OM', 'PS', 'YE',
    'MA', 'DZ', 'TN', 'LY', 'SD', 'MR', 'SO', 'DJ', 'KM',
  ]);
  if (arabCountries.has(code)) return 'ar';

  const englishCountries = new Set(['US', 'GB', 'CA', 'AU', 'NZ', 'IE', 'SG', 'ZA', 'IN', 'PK', 'PH', 'NG']);
  if (englishCountries.has(code)) return 'en';

  if (code === 'TR' || code === 'AZ' || code === 'CY') return 'tr';
  if (code === 'FR' || code === 'BE' || code === 'MC' || code === 'LU' || code === 'SN' || code === 'CI') return 'fr';
  if (code === 'DE' || code === 'AT' || code === 'CH' || code === 'LI') return 'de';
  if (
    code === 'ES' || code === 'MX' || code === 'AR' || code === 'CO' || code === 'CL' ||
    code === 'PE' || code === 'VE' || code === 'EC' || code === 'BO' || code === 'PY' ||
    code === 'UY' || code === 'CR' || code === 'PA' || code === 'DO' || code === 'GT'
  ) return 'es';
  if (code === 'IR' || code === 'AF' || code === 'TJ') return 'fa';

  return 'en';
}
