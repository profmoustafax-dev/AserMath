/**
 * Single-Codebase Dual-Deploy URL Routing (Law 18)
 * - On GitHub Pages (/AserMath/): VITE_API_BASE_URL points to our live Vercel fra1 bridge
 *   (e.g. https://cinderella-science.vercel.app)
 * - On AI Studio / Local Express dev server: falls back to relative /api/*
 * - Static .m4a assets ALWAYS resolve via import.meta.env.BASE_URL so subpath hosting never breaks!
 */

const RAW_API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '');

export function apiUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  if (RAW_API_BASE) {
    return `${RAW_API_BASE}${cleanPath}`;
  }
  return cleanPath;
}

export function assetUrl(relativePath: string): string {
  const base = (import.meta.env.BASE_URL ?? './').replace(/\/+$/, '');
  const cleanRel = relativePath.replace(/^\/+/, '');
  if (!base || base === '.') {
    return `./${cleanRel}`;
  }
  return `${base}/${cleanRel}`;
}

export const SUBJECT_ID = 'math-prep3' as const;
export const STUDENT_ALIAS = 'Aser' as const;
