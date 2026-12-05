import html2canvas from 'html2canvas';

const UNSUPPORTED_COLOR_FN_REGEX = /\b(?:oklch|oklab|lch|lab|color-mix)\s*\(/i;

const COLOR_STYLE_PROPS: Array<{ cssProp: string; jsProp: keyof CSSStyleDeclaration }> = [
  { cssProp: 'color', jsProp: 'color' },
  { cssProp: 'background-color', jsProp: 'backgroundColor' },
  { cssProp: 'border-top-color', jsProp: 'borderTopColor' },
  { cssProp: 'border-right-color', jsProp: 'borderRightColor' },
  { cssProp: 'border-bottom-color', jsProp: 'borderBottomColor' },
  { cssProp: 'border-left-color', jsProp: 'borderLeftColor' },
  { cssProp: 'outline-color', jsProp: 'outlineColor' },
  { cssProp: 'text-decoration-color', jsProp: 'textDecorationColor' },
  { cssProp: 'column-rule-color', jsProp: 'columnRuleColor' },
  { cssProp: 'caret-color', jsProp: 'caretColor' },
  { cssProp: 'fill', jsProp: 'fill' },
  { cssProp: 'stroke', jsProp: 'stroke' },
  { cssProp: 'stop-color', jsProp: 'stopColor' },
  { cssProp: 'flood-color', jsProp: 'floodColor' },
  { cssProp: 'lighting-color', jsProp: 'lightingColor' },
];

function createColorConverter(): (expr: string, fallback?: string) => string {
  if (typeof document === 'undefined') {
    return (_expr, fallback = '#0f172a') => fallback;
  }
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  return (expr: string, fallback = '#0f172a'): string => {
    const clean = (expr || '').trim();
    if (!clean) return fallback;
    if (!ctx) return fallback;
    try {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = 'rgba(0,0,0,0)';
      ctx.fillStyle = clean;
      // If browser couldn't parse clean (e.g. unresolved CSS var), fallback cleanly
      if (ctx.fillStyle === 'rgba(0, 0, 0, 0)' && !/transparent|,\s*0\s*\)$/i.test(clean)) {
        return fallback;
      }
      ctx.fillRect(0, 0, 1, 1);
      const data = ctx.getImageData(0, 0, 1, 1).data;
      const r = data[0];
      const g = data[1];
      const b = data[2];
      const a = data[3];
      if (a === 0) return 'transparent';
      if (a === 255) return `rgb(${r}, ${g}, ${b})`;
      return `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(3)})`;
    } catch {
      return fallback;
    }
  };
}

/**
 * Replace any oklch(...), oklab(...), lch(...), lab(...), color-mix(...) function calls in a CSS string
 * (handles nested parentheses accurately) with browser-resolved rgb/rgba values.
 */
function replaceUnsupportedColorFunctionsInCss(
  cssText: string,
  convertColor: (expr: string, fallback?: string) => string
): string {
  if (!cssText || !UNSUPPORTED_COLOR_FN_REGEX.test(cssText)) return cssText;

  const fnStartRegex = /\b(?:oklch|oklab|lch|lab|color-mix)\s*\(/gi;
  let result = '';
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = fnStartRegex.exec(cssText)) !== null) {
    const startIdx = match.index;
    const openParenIdx = cssText.indexOf('(', startIdx);
    if (openParenIdx === -1) break;

    let depth = 1;
    let cursor = openParenIdx + 1;
    while (cursor < cssText.length && depth > 0) {
      const ch = cssText[cursor];
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      cursor++;
    }

    if (depth === 0) {
      result += cssText.slice(lastIndex, startIdx);
      const fullExpr = cssText.slice(startIdx, cursor);
      const converted = fullExpr.includes('var(')
        ? '#0f172a'
        : convertColor(fullExpr, '#0f172a');
      result += converted;
      lastIndex = cursor;
      fnStartRegex.lastIndex = cursor;
    } else {
      break;
    }
  }

  result += cssText.slice(lastIndex);
  return result;
}

function sanitizeClonedDocumentStyles(clonedDoc: Document, clonedTarget: HTMLElement): void {
  const convertColor = createColorConverter();
  const clonedWin = clonedDoc.defaultView || window;

  // 1. Sanitize all <style> elements inside the cloned document so html2canvas CSS parser never sees oklch()
  const styleTags = Array.from(clonedDoc.querySelectorAll('style'));
  for (const styleEl of styleTags) {
    const text = styleEl.textContent || '';
    if (UNSUPPORTED_COLOR_FN_REGEX.test(text)) {
      styleEl.textContent = replaceUnsupportedColorFunctionsInCss(text, convertColor);
    }
  }

  // 2. Neutralize external/bundled <link rel="stylesheet"> sheets if they contain oklch/oklab/color-mix
  // (keep font sheets like Google Fonts and KaTeX untouched)
  const linkTags = Array.from(clonedDoc.querySelectorAll('link[rel="stylesheet"]'));
  for (const linkEl of linkTags) {
    const href = (linkEl.getAttribute('href') || '').toLowerCase();
    if (href.includes('fonts.googleapis.com') || href.includes('katex')) continue;

    try {
      // Inspect corresponding stylesheet in the live document
      const liveSheet = Array.from(document.styleSheets).find((s) =>
        s.href ? s.href.toLowerCase().includes(href) || href.includes(s.href.toLowerCase()) : false
      );
      if (liveSheet && liveSheet.cssRules) {
        const rulesText = Array.from(liveSheet.cssRules)
          .map((r) => r.cssText)
          .join('\n');
        if (UNSUPPORTED_COLOR_FN_REGEX.test(rulesText)) {
          const replacementStyle = clonedDoc.createElement('style');
          replacementStyle.textContent = replaceUnsupportedColorFunctionsInCss(rulesText, convertColor);
          linkEl.parentNode?.replaceChild(replacementStyle, linkEl);
        }
      }
    } catch {
      // Cross-origin CSS without CORS cannot contain our app's local Tailwind v4 rules; ignore safely
    }
  }

  // 3. Force safe hex colors on html & body in the clone so html2canvas root canvas background never fails
  if (clonedDoc.documentElement) {
    clonedDoc.documentElement.style.setProperty('background-color', '#ffffff', 'important');
    clonedDoc.documentElement.style.setProperty('background-image', 'none', 'important');
    clonedDoc.documentElement.style.setProperty('color', '#0f172a', 'important');
    clonedDoc.documentElement.style.setProperty('border-color', '#cbd5e1', 'important');
    clonedDoc.documentElement.style.setProperty('outline-color', 'transparent', 'important');
    clonedDoc.documentElement.style.setProperty('box-shadow', 'none', 'important');
    clonedDoc.documentElement.style.setProperty('text-decoration-color', '#0f172a', 'important');
  }
  if (clonedDoc.body) {
    clonedDoc.body.style.setProperty('background-color', '#ffffff', 'important');
    clonedDoc.body.style.setProperty('background-image', 'none', 'important');
    clonedDoc.body.style.setProperty('color', '#0f172a', 'important');
    clonedDoc.body.style.setProperty('border-color', '#cbd5e1', 'important');
    clonedDoc.body.style.setProperty('outline-color', 'transparent', 'important');
    clonedDoc.body.style.setProperty('box-shadow', 'none', 'important');
    clonedDoc.body.style.setProperty('text-decoration-color', '#0f172a', 'important');
  }

  // 4. Walk target subtree and flatten any remaining computed oklch/oklab/color-mix CSS property to rgb/rgba
  const nodes: HTMLElement[] = [
    clonedTarget,
    ...(Array.from(clonedTarget.querySelectorAll('*')) as HTMLElement[]),
  ];

  for (const node of nodes) {
    if (!node || !node.style) continue;
    let computed: CSSStyleDeclaration;
    try {
      computed = clonedWin.getComputedStyle(node);
    } catch {
      continue;
    }

    for (const { cssProp, jsProp } of COLOR_STYLE_PROPS) {
      const val = String(computed[jsProp] || '');
      if (val && UNSUPPORTED_COLOR_FN_REGEX.test(val)) {
        const fallback = cssProp.includes('background') ? '#ffffff' : '#0f172a';
        const resolved = replaceUnsupportedColorFunctionsInCss(val, (expr) =>
          convertColor(expr, fallback)
        );
        node.style.setProperty(cssProp, resolved, 'important');
      }
    }

    const bgImg = String(computed.backgroundImage || '');
    if (bgImg && bgImg !== 'none' && UNSUPPORTED_COLOR_FN_REGEX.test(bgImg)) {
      const resolvedBgImg = replaceUnsupportedColorFunctionsInCss(bgImg, (expr) =>
        convertColor(expr, 'transparent')
      );
      node.style.setProperty('background-image', resolvedBgImg, 'important');
    }

    const boxShadow = String(computed.boxShadow || '');
    if (boxShadow && boxShadow !== 'none' && UNSUPPORTED_COLOR_FN_REGEX.test(boxShadow)) {
      const resolvedShadow = replaceUnsupportedColorFunctionsInCss(boxShadow, (expr) =>
        convertColor(expr, 'rgba(15, 23, 42, 0.08)')
      );
      node.style.setProperty('box-shadow', resolvedShadow, 'important');
    }

    const textShadow = String(computed.textShadow || '');
    if (textShadow && textShadow !== 'none' && UNSUPPORTED_COLOR_FN_REGEX.test(textShadow)) {
      node.style.setProperty('text-shadow', 'none', 'important');
    }
  }
}

export async function safeHtml2Canvas(
  element: HTMLElement,
  options: Parameters<typeof html2canvas>[1] = {}
): Promise<HTMLCanvasElement> {
  const userOnClone = options?.onclone;
  return await html2canvas(element, {
    ...options,
    backgroundColor: options?.backgroundColor ?? '#ffffff',
    onclone: (clonedDoc, clonedElement) => {
      sanitizeClonedDocumentStyles(clonedDoc, clonedElement);
      if (typeof userOnClone === 'function') {
        userOnClone(clonedDoc, clonedElement);
      }
    },
  });
}
