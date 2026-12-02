/**
 * Base-path helper.
 *
 * The same build is published twice: Vercel at `/` and GitHub Pages at
 * `/porfoliofu/`. `BASE_URL` carries the difference; every hard-coded asset
 * URL must go through this so the Pages build does not 404.
 *
 * Always returns a leading slash and never a double slash.
 */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const clean = path.replace(/^\/+/, '');
  return clean ? `${base}/${clean}` : `${base}/`;
}
