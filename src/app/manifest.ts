import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ApexSNBT - Autonomous UTBK Learning Platform',
    short_name: 'ApexSNBT',
    description:
      'Platform persiapan UTBK SNBT cerdas berbasis Item Response Theory (IRT 3PL), FSRS spaced repetition, dan analitik metakognisi.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F7F7F7',
    theme_color: '#393E46',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
    ],
  };
}
