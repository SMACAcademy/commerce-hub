// The folder the app is served from: '' at a site's root, '/commerce-hub/accountancy' inside the Study Hub
// (set at build time from AM_BASE_PATH, see next.config.ts). Next.js adds it to <Link>, router and asset URLs by
// itself; only URLs the app writes by hand (history.replaceState, the service worker, the manifest) need withBase.
export const BASE_PATH: string = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** An app path ('/topics', '/') as the browser sees it under the base path. */
export function withBase(path: string): string {
  return path === '/' ? `${BASE_PATH}/` : BASE_PATH + path;
}
