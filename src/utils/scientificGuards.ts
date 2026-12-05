// Shared scientific terminology, equation, and circuit-symbol preservation helpers

const PROTECTED_CIRCUIT_SYMBOLS = new Set([
  'r', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'rf', 'rin', 'rout',
  'l', 'l1', 'l2', 'c', 'c1', 'c2', 'c3',
  'vcc', 'vdd', 'vss', 'vee', 'gnd', 'vin', 'vout', 'iin', 'iout',
  's', 'm', 't', 'w', 'h', 'f', 'v', 'i', 'z', 'x', 'y', 'k', 'q',
  'v(t)', 'y(t)', 'x(t)', 'i(t)', 'f(t)', 'h(t)', 's(t)',
]);

const SCIENTIFIC_EXACT_AR_MAP: Array<[RegExp, string]> = [
  [/^introduction$/i, 'مقدمة'],
  [/^audio output$/i, 'خرج الصوت'],
  [/^audio signal waveform$/i, 'شكل موجة الإشارة الصوتية'],
  [/^temperature display$/i, 'شاشة درجة الحرارة'],
  [/^voltage to temperature conversion$/i, 'تحويل الجهد إلى درجة حرارة'],
  [/^thermal resistor$/i, 'مقاومة حرارية'],
  [/^time\s*\(\s*s\s*\)$/i, 'الزمن (ثانية)'],
  [/^various systems$/i, 'الأنظمة المختلفة'],
];

/**
 * Returns true if the token/string is a standalone equation, number, unit,
 * sub-figure label like (a)/(b)/(c), or circuit symbol that MUST NOT be translated.
 */
export function isProtectedScientificSymbol(raw: string): boolean {
  const t = (raw || '').trim();
  if (!t) return true;

  // Standalone numbers, page numbers, chapter-figure numbers (1, 2, 1-1, 3.14)
  if (/^[\d\s.,;:!?_+\-=/*^%&|~<>()[\]{}#$@'"`\\°Ωµα-ωΑ-Ω—–-]+$/.test(t)) {
    return true;
  }

  // Sub-figure labels: (a), (b), (c), (d), (e), (i), (ii), [a], a)
  if (/^[\(\[]\s*[a-zA-Z0-9ivx]{1,4}\s*[\)\]]$/.test(t)) {
    return true;
  }

  // Known electrical/physics/diagram symbols: R1, R2, R3, L, C, v(t), y(t), Vcc, S, M, T, W, H, F
  const lower = t.toLowerCase().replace(/\s+/g, '');
  if (PROTECTED_CIRCUIT_SYMBOLS.has(lower)) {
    return true;
  }

  // Single uppercase/lowercase Latin letter or subscripted letter like R_1, V_0, I_in
  if (/^[a-zA-Z](?:[_]?\d{1,2}|[₀-₉]{1,2})?$/.test(t)) {
    return true;
  }

  // Function notation symbols: x(t), v(t), y(t), f(x), sin(wt), etc.
  if (/^[a-zA-Z]{1,4}\(\s*[a-zA-Z0-9,\s]+\s*\)$/.test(t)) {
    return true;
  }

  // Equations and mathematical/chemical expressions with '=' or operators
  if (/^[a-zA-Z0-9_\s\(\)\[\]]{1,24}\s*=\s*[a-zA-Z0-9_\s.+\-*/^()πθωαβγ]+$/.test(t)) {
    return true;
  }

  // Trigonometric / MATLAB / math functions
  if (/^(sin|cos|tan|cot|sec|csc|log|log10|ln|exp|sqrt|abs|diff|int|plot|linspace|lim|sum)\s*[\(\[].*[\)\]]$/i.test(t)) {
    return true;
  }

  // LaTeX formulas
  if (/^\${1,2}[^$]+\${1,2}$/.test(t)) {
    return true;
  }

  // Standalone numeric measurements & units
  if (/^\d+(\.\d+)?\s*(m\/s|km\/h|kg|g|mg|hz|khz|mhz|ghz|°c|°f|k|ω|ohm|v|mv|kv|a|ma|w|kw|mw|j|kj|n|pa|kpa|bar|mol|s|ms|µs|db)$/i.test(t)) {
    return true;
  }

  // Chemical formulas like H2O, CO2, H2SO4, NaCl (short token without spaces)
  if (!t.includes(' ') && /^(?:[A-Z][a-z]?\d*){2,}$/.test(t) && /\d/.test(t)) {
    return true;
  }

  // Greek letters / power variables
  if (/^([a-zA-Z]|theta|alpha|beta|gamma|lambda|omega|pi|mu|phi|rho|sigma|tau)(\s*[\^_]\s*[a-zA-Z0-9]+)?$/i.test(t)) {
    return true;
  }

  return false;
}

/**
 * Checks curated high-precision scientific Arabic equivalents when translating into Arabic.
 */
export function lookupScientificArabicOverride(sourceText: string): string | null {
  const trimmed = (sourceText || '').trim();
  if (!trimmed) return null;

  for (const [pattern, translation] of SCIENTIFIC_EXACT_AR_MAP) {
    if (pattern.test(trimmed)) {
      return translation;
    }
  }

  // Handle "Figure 1-1 Various systems" -> "الشكل 1-1 الأنظمة المختلفة"
  const figMatch = trimmed.match(/^(?:Figure|Fig\.?)\s+([0-9]+(?:[-.][0-9]+)*)\s*[:\-–]?\s*(.+)$/i);
  if (figMatch) {
    const num = figMatch[1];
    const rest = figMatch[2].trim();
    const restOverride = lookupScientificArabicOverride(rest);
    if (restOverride) {
      return `الشكل ${num} ${restOverride}`;
    }
  }

  return null;
}

/**
 * Masks inline equations and circuit symbols with placeholders before sending
 * a paragraph to fallback translators (LibreTranslate / GTX / MyMemory), then restores them.
 */
export function maskProtectedInlineTokens(text: string): {
  masked: string;
  tokens: string[];
} {
  const tokens: string[] = [];
  const hold = (match: string) => {
    const idx = tokens.length;
    tokens.push(match);
    return `[[SYM_${idx}]]`;
  };

  let out = text;

  // 1. LaTeX formulas $...$ / $$...$$
  out = out.replace(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/g, hold);

  // 2. Equations like x(t) = sin(p t) or f = 1/T
  out = out.replace(
    /\b[a-zA-Z](?:[0-9]{1,2})?(?:\(\s*[a-zA-Z0-9,\s]+\s*\))?\s*=\s*(?:sin|cos|tan|log|exp|sqrt|[a-zA-Z0-9.+\-*/^()\s]{1,36})/g,
    (m) => (/[+\-*/^()]|\b(sin|cos|tan|log|exp|sqrt)\b/i.test(m) ? hold(m.trim()) : m)
  );

  // 3. Function signals v(t), y(t), x(t), i(t)
  out = out.replace(/\b[vxyifhsVXYIFHS]\(\s*t\s*\)/g, hold);

  // 4. Circuit labels R1, R2, R3, Vcc, GND and subfigure markers (a), (b), (c)
  out = out.replace(/\b(?:R[1-9]|C[1-9]|L[1-9]|Vcc|Vdd|Vss|GND|Vin|Vout)\b/g, hold);
  out = out.replace(/\(\s*[a-e]\s*\)/g, hold);

  return { masked: out, tokens };
}

export function restoreProtectedInlineTokens(translated: string, tokens: string[]): string {
  if (!tokens.length) return translated;
  let out = translated;
  tokens.forEach((orig, idx) => {
    const tokenRegex = new RegExp(`\\[\\[\\s*SYM_${idx}\\s*\\]\\]`, 'gi');
    out = out.replace(tokenRegex, orig);
  });
  return out;
}
