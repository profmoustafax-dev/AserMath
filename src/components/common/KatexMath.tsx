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
        className={`katex-block-ltr ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      dir="ltr"
      className={`katex-ltr ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface ArabicCoachTextProps {
  text: string;
  className?: string;
}

/**
 * Renders Masculine Cairo Egyptian Arabic mentor prose (RTL) while automatically isolating
 * verbatim English Math/Science terms inside <bdi dir="ltr" className="math-term"> spans.
 */
export const ArabicCoachText: React.FC<ArabicCoachTextProps> = ({ text, className = '' }) => {
  const segments = useMemo(() => {
    // Match English math tokens/phrases (letters, math symbols, x, AB, domain, mean, ECF, Minimum, etc.)
    const regex = /([A-Za-z△∠ℝ∅σx̄][A-Za-z0-9\s\-+*/=()²³¯\\{}.,<>∼∥∠△ℝ∅σ]*[A-Za-z0-9)²³}])|([A-Za-zℝ∅σ])/g;
    const parts: { text: string; isLtr: boolean }[] = [];
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(text)) !== null) {
      if (m.index > last) {
        parts.push({ text: text.slice(last, m.index), isLtr: false });
      }
      parts.push({ text: m[0], isLtr: true });
      last = regex.lastIndex;
    }
    if (last < text.length) {
      parts.push({ text: text.slice(last), isLtr: false });
    }
    return parts;
  }, [text]);

  return (
    <p dir="rtl" className={`font-arabic text-right text-slate-200 leading-relaxed ${className}`}>
      {segments.map((seg, i) =>
        seg.isLtr ? (
          <bdi key={i} dir="ltr" className="math-term mx-0.5">
            {seg.text}
          </bdi>
        ) : (
          <React.Fragment key={i}>{seg.text}</React.Fragment>
        )
      )}
    </p>
  );
};
