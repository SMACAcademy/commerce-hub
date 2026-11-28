import type { MetadataRoute } from 'next';
import { APP_DESCRIPTION } from '@/content/topicCourses';
import { withBase } from '@/lib/basePath';

// The manifest never changes after the build; a static export needs to be told so.
export const dynamic = 'force-static';

// A manifest cannot read CSS variables, so these repeat --color-canvas and --color-primary from globals.css.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Accountancy Learning App · Commerce Study Hub',
    short_name: 'Accountancy',
    description: APP_DESCRIPTION,
    start_url: withBase('/start'),
    scope: withBase('/'),
    display: 'standalone',
    background_color: '#f2f4f3',
    theme_color: '#2747a6',
    icons: [
      { src: withBase('/icons/icon-192.png'), sizes: '192x192', type: 'image/png' },
      { src: withBase('/icons/icon-512.png'), sizes: '512x512', type: 'image/png' },
      { src: withBase('/icons/icon-maskable-512.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
