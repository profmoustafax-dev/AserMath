import React, { useMemo } from 'react';
import katex from 'katex';

interface KatexMathProps {
  latex: string;
  block?: boolean;
  className?: string;
}

/**
 * Isolated LTR KaTeX renderer (trust: false for strict XSS safety).
 */
export const KatexMath: React.FC<KatexMathProps> = ({ latex, block = false, className = '' }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: block,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return latex;
    }
  }, [latex, block]);

  if (block) {
    return (
      <div
        dir="ltr"
        lang="en"
        translate="no"
        className={`katex-block-ltr ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      dir="ltr"
      lang="en"
      translate="no"
      className={`katex-ltr ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

/**
 * Converts accidental ASCII math notation (a^(b), a^2, sqrt(x), *) into clean LaTeX
 * so raw programming carets/stars NEVER render visibly anywhere in the UI.
 */
function sanitizeAsciiMathToLatex(raw: string): string {
  let s = raw.trim();
  // Convert sqrt(...) -> \sqrt{...}
  s = s.replace(/sqrt\(([^)]+)\)/gi, '\\sqrt{$1}');
  // Convert base^(exp) -> base^{exp}
  s = s.replace(/\^\(([^)]+)\)/g, '^{$1}');
  // Convert a * b -> a \times b
  s = s.replace(/\s*\*\s*/g, ' \\times ');
  // Convert unicode symbols KaTeX prefers as commands
  s = s.replace(/ℝ/g, '\\mathbb{R}').replace(/∅/g, '\\emptyset');
  return s;
}

/**
 * Renders an English UI string (choice button, step label, prompt) with automatic MOE math typesetting:
 * - `$...$` blocks render via KaTeX
 * - Standalone LaTeX or caret/fraction expressions render via KaTeX
 * - Plain English labels stay crisp readable UI text
 */
export const InlineMathText: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => {
  const parts = useMemo(() => {
    const trimmed = text.trim();
    // Whole-string LaTeX or math expression (e.g., "a^{15}", "x^{-2} = \frac{1}{x^2}", "(x - 4)^2", "√3/2")
    const looksPureMath =
      !trimmed.includes('$') &&
      (/\\(?:frac|sqrt|times|mathbb|emptyset|cdot|pm|neq|le|ge)/.test(trimmed) ||
        (/[\^]/.test(trimmed) && !/[A-Za-z]{4,}\s+[A-Za-z]{3,}/.test(trimmed)) ||
        /^-?(?:√\d+|\d+)\/(?:√\d+|\d+)$/.test(trimmed));

    if (looksPureMath) {
      let latex = sanitizeAsciiMathToLatex(trimmed);
      // Convert simple fractions like √3/2, 1/√2, 1/2, -3/4 into \frac{...}{...}
      const simpleFrac = latex.match(/^(-?)(√\d+|\d+)\/(√\d+|\d+)$/);
      if (simpleFrac) {
        const [, sign, num, den] = simpleFrac;
        const fmt = (v: string) => v.replace(/^√(\d+)$/, '\\sqrt{$1}');
        latex = `${sign}\\frac{${fmt(num)}}{${fmt(den)}}`;
      }
      return [{ type: 'katex' as const, content: latex }];
    }

    // Parse inline $...$ blocks
    const out: { type: 'text' | 'katex'; content: string }[] = [];
    const dollarRe = /\$([^$]+)\$/g;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = dollarRe.exec(text)) !== null) {
      if (m.index > last) out.push({ type: 'text', content: text.slice(last, m.index) });
      out.push({ type: 'katex', content: sanitizeAsciiMathToLatex(m[1]) });
      last = dollarRe.lastIndex;
    }
    if (last < text.length) out.push({ type: 'text', content: text.slice(last) });

    // Safety pass on plain text segments: catch any stray raw caret/sqrt/asterisk
    const finalOut: { type: 'text' | 'katex'; content: string }[] = [];
    const rawMathRe =
      /(\([A-Za-z0-9+\-−\s]+\)\^(?:\([^)]+\)|\{[^}]+\}|-?[A-Za-z0-9]+)|[A-Za-z0-9]+\^(?:\([^)]+\)|\{[^}]+\}|-?[A-Za-z0-9]+)|sqrt\([^)]+\))/gi;

    for (const seg of out) {
      if (seg.type === 'katex') {
        finalOut.push(seg);
        continue;
      }
      let segLast = 0;
      let rm: RegExpExecArray | null;
      while ((rm = rawMathRe.exec(seg.content)) !== null) {
        if (rm.index > segLast) {
          finalOut.push({
            type: 'text',
            content: seg.content.slice(segLast, rm.index).replace(/\s\*\s/g, ' × '),
          });
        }
        finalOut.push({ type: 'katex', content: sanitizeAsciiMathToLatex(rm[0]) });
        segLast = rawMathRe.lastIndex;
      }
      if (segLast < seg.content.length) {
        finalOut.push({
          type: 'text',
          content: seg.content.slice(segLast).replace(/\s\*\s/g, ' × '),
        });
      }
    }
    return finalOut;
  }, [text]);

  return (
    <span className={className}>
      {parts.map((p, idx) =>
        p.type === 'katex' ? (
          <KatexMath key={idx} latex={p.content} className="mx-0.5" />
        ) : (
          <React.Fragment key={idx}>{p.content}</React.Fragment>
        )
      )}
    </span>
  );
};

interface ArabicCoachTextProps {
  text: string;
  className?: string;
}

type CoachSeg =
  | { kind: 'ar'; text: string }
  | { kind: 'ltr'; text: string }
  | { kind: 'katex'; latex: string };

/**
 * Renders Masculine Cairo Egyptian Arabic mentor prose (RTL) while:
 * 1) Rendering any `$...$` or accidental raw `^` / `sqrt(...)` / `\frac` expressions via KaTeX
 * 2) Isolating every verbatim English Math/Science term inside `<bdi dir="ltr" lang="en" translate="no">` pills
 * 3) Ensuring ZERO raw programming carets (^), asterisks (*), or sqrt() ever appear visibly.
 */
export const ArabicCoachText: React.FC<ArabicCoachTextProps> = ({ text, className = '' }) => {
  const segments = useMemo<CoachSeg[]>(() => {
    // Strip stray markdown bold/code ticks that an LLM might accidentally emit
    const cleaned = text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');

    // Pass 1: extract explicit $...$ KaTeX expressions and raw caret/sqrt math expressions
    const mathRe =
      /\$([^$]+)\$|(\([A-Za-z0-9+\-−\s]+\)\^(?:\([^)]+\)|\{[^}]+\}|-?[A-Za-z0-9]+)|[A-Za-z0-9]+\^(?:\([^)]+\)|\{[^}]+\}|-?[A-Za-z0-9]+)|sqrt\([^)]+\))/gi;

    const pass1: CoachSeg[] = [];
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = mathRe.exec(cleaned)) !== null) {
      if (m.index > last) {
        pass1.push({ kind: 'ar', text: cleaned.slice(last, m.index) });
      }
      const rawLatex = m[1] ?? m[2] ?? '';
      pass1.push({ kind: 'katex', latex: sanitizeAsciiMathToLatex(rawLatex) });
      last = mathRe.lastIndex;
    }
    if (last < cleaned.length) {
      pass1.push({ kind: 'ar', text: cleaned.slice(last) });
    }

    // Pass 2: inside remaining prose, isolate verbatim English Math/Science terms inside <bdi dir="ltr">
    const ltrRe =
      /([A-Za-z△∠ℝ∅σx̄][A-Za-z0-9\s\-−+×÷/=()²³¹⁰⁴⁵⁶⁷⁸⁹¯\\{}.,<>∼∥∠△ℝ∅σ°]*[A-Za-z0-9)²³¹⁰⁴⁵⁶⁷⁸⁹}°])|([A-Za-zℝ∅σ])/g;

    const result: CoachSeg[] = [];
    for (const chunk of pass1) {
      if (chunk.kind !== 'ar') {
        result.push(chunk);
        continue;
      }
      const prose = chunk.text.replace(/\s\*\s/g, ' × ');
      let pLast = 0;
      let lm: RegExpExecArray | null;
      while ((lm = ltrRe.exec(prose)) !== null) {
        if (lm.index > pLast) {
          result.push({ kind: 'ar', text: prose.slice(pLast, lm.index) });
        }
        result.push({ kind: 'ltr', text: lm[0] });
        pLast = ltrRe.lastIndex;
      }
      if (pLast < prose.length) {
        result.push({ kind: 'ar', text: prose.slice(pLast) });
      }
    }

    return result;
  }, [text]);

  return (
    <p dir="rtl" className={`font-arabic text-right text-slate-200 leading-relaxed ${className}`}>
      {segments.map((seg, i) => {
        if (seg.kind === 'katex') {
          return (
            <bdi key={i} dir="ltr" lang="en" translate="no" className="math-term mx-0.5 inline-block">
              <KatexMath latex={seg.latex} />
            </bdi>
          );
        }
        if (seg.kind === 'ltr') {
          return (
            <bdi key={i} dir="ltr" lang="en" translate="no" className="math-term mx-0.5">
              {seg.text}
            </bdi>
          );
        }
        return <React.Fragment key={i}>{seg.text}</React.Fragment>;
      })}
    </p>
  );
};
