/**
 * Resolves a static asset path in `public/` against Vite's configured `BASE_URL`,
 * so images work both locally and when hosted under a subpath (e.g. GitHub Pages).
 */
export function assetUrl(path: string): string {
  const clean = path.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${clean}`;
}
