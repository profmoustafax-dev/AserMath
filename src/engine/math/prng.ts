// Deterministic Mulberry32 PRNG and exact algebraic formatting helpers
// Zero floating-point drift in math generation

export type Rng = () => number;

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return function next(): number {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randInt(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

export function pick<T>(rng: Rng, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function shuffle<T>(rng: Rng, arr: readonly T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function simplifyFrac(num: number, den: number): { num: number; den: number } {
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
}

export function formatFracLatex(num: number, den: number): string {
  const { num: n, den: d } = simplifyFrac(num, den);
  if (d === 1) return `${n}`;
  if (n < 0) return `-\\frac{${Math.abs(n)}}{${d}}`;
  return `\\frac{${n}}{${d}}`;
}

export function formatLinearFactor(root: number): string {
  if (root === 0) return 'x';
  if (root > 0) return `(x - ${root})`;
  return `(x + ${Math.abs(root)})`;
}

export function formatBareLinear(root: number): string {
  if (root === 0) return 'x';
  if (root > 0) return `x - ${root}`;
  return `x + ${Math.abs(root)}`;
}

/** Expands (x - r1)(x - r2) cleanly into LaTeX quadratic x^2 + bx + c */
export function formatQuadraticFromRoots(r1: number, r2: number): string {
  const b = -(r1 + r2);
  const c = r1 * r2;
  const parts: string[] = ['x^2'];
  if (b !== 0) {
    if (b === 1) parts.push('+ x');
    else if (b === -1) parts.push('- x');
    else if (b > 0) parts.push(`+ ${b}x`);
    else parts.push(`- ${Math.abs(b)}x`);
  }
  if (c !== 0) {
    if (c > 0) parts.push(`+ ${c}`);
    else parts.push(`- ${Math.abs(c)}`);
  }
  return parts.join(' ');
}

export function formatExpandedQuadratic(a: number, h: number, k: number): string {
  // a(x - h)^2 + k = a x^2 - 2ah x + (a h^2 + k)
  const b = -2 * a * h;
  const c = a * h * h + k;
  const parts: string[] = [];
  if (a === 1) parts.push('x^2');
  else if (a === -1) parts.push('-x^2');
  else parts.push(`${a}x^2`);

  if (b !== 0) {
    if (b === 1) parts.push('+ x');
    else if (b === -1) parts.push('- x');
    else if (b > 0) parts.push(`+ ${b}x`);
    else parts.push(`- ${Math.abs(b)}x`);
  }
  if (c !== 0) {
    if (c > 0) parts.push(`+ ${c}`);
    else parts.push(`- ${Math.abs(c)}`);
  }
  return parts.join(' ');
}

export function formatVertexForm(a: number, h: number, k: number): string {
  const sign = a < 0 ? '-' : '';
  const inner = h === 0 ? 'x^2' : h > 0 ? `(x - ${h})^2` : `(x + ${Math.abs(h)})^2`;
  const tail = k === 0 ? '' : k > 0 ? ` + ${k}` : ` - ${Math.abs(k)}`;
  return `${sign}${inner}${tail}`;
}

export function parseNumericInput(raw: string): number | null {
  const s = raw.trim().replace(/\s+/g, '').replace('−', '-');
  if (!s) return null;
  // Support fractions like -3/2 or 5/4
  if (s.includes('/')) {
    const parts = s.split('/');
    if (parts.length !== 2) return null;
    const num = Number(parts[0]);
    const den = Number(parts[1]);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return null;
    return num / den;
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function approxEq(a: number, b: number, eps = 1e-3): boolean {
  return Math.abs(a - b) <= eps;
}
