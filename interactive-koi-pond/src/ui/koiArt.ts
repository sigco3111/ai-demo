import type { KoiVariety } from '../types';

/**
 * Generates crisp, bespoke top-down Nishikigoi SVG illustrations for the 4 selection cards
 * and floating drag-to-place ghost preview.
 */
export function renderKoiSvg(variety: KoiVariety, idPrefix: string): string {
  const uid = `${idPrefix}-${variety}`;

  const bodyFillMap: Record<KoiVariety, string> = {
    kohaku: `url(#${uid}-base)`,
    showa: `url(#${uid}-base)`,
    'golden-ogon': `url(#${uid}-gold)`,
    platinum: `url(#${uid}-plat)`,
  };

  const finColorMap: Record<KoiVariety, string> = {
    kohaku: 'rgba(255, 250, 245, 0.88)',
    showa: 'rgba(245, 245, 243, 0.85)',
    'golden-ogon': 'rgba(255, 232, 140, 0.88)',
    platinum: 'rgba(235, 246, 255, 0.90)',
  };

  let markings = '';
  if (variety === 'kohaku') {
    markings = `
      <path d="M40,21 C45,19 52,20 55,25 C58,31 53,36 47,36 C41,36 37,30 40,21 Z" fill="#df2d18" />
      <path d="M36,44 C44,39 58,40 62,49 C65,58 59,68 49,70 C39,71 33,62 36,44 Z" fill="#e6371b" />
      <path d="M42,78 C49,75 56,77 57,84 C58,90 52,95 46,94 C41,93 38,85 42,78 Z" fill="#d92916" />
    `;
  } else if (variety === 'showa') {
    markings = `
      <path d="M38,23 C45,19 55,22 57,30 C59,37 51,42 44,40 C37,38 34,30 38,23 Z" fill="#df2d19" />
      <path d="M35,52 C43,46 58,48 61,58 C63,67 55,75 45,74 C36,73 32,62 35,52 Z" fill="#dc2c18" />
      <path d="M35,34 C42,32 48,38 49,47 C50,54 41,57 36,52 C32,47 31,38 35,34 Z" fill="#181c22" />
      <path d="M51,36 C59,36 65,44 63,53 C61,60 54,59 51,51 C48,44 47,37 51,36 Z" fill="#16191f" />
      <path d="M39,73 C47,69 57,72 58,82 C58,90 49,93 43,90 C38,86 36,78 39,73 Z" fill="#171b21" />
      <path d="M44,18 C47,16 52,18 51,23 C50,26 45,25 44,18 Z" fill="#171b21" />
    `;
  } else if (variety === 'golden-ogon') {
    markings = `
      <ellipse cx="48" cy="48" rx="11" ry="26" fill="url(#${uid}-gold-sheen)" opacity="0.72" />
      <path d="M41,38 Q48,43 55,38 M39,47 Q48,52 57,47 M39,56 Q48,61 57,56 M41,65 Q48,70 55,65 M43,74 Q48,78 53,74"
            stroke="rgba(168, 98, 12, 0.34)" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    `;
  } else {
    markings = `
      <ellipse cx="48" cy="48" rx="10" ry="27" fill="url(#${uid}-plat-sheen)" opacity="0.82" />
      <path d="M41,38 Q48,43 55,38 M39,47 Q48,52 57,47 M39,56 Q48,61 57,56 M41,65 Q48,70 55,65 M43,74 Q48,78 53,74"
            stroke="rgba(128, 152, 174, 0.35)" stroke-width="1.15" fill="none" stroke-linecap="round"/>
    `;
  }

  const motoguroLeft =
    variety === 'showa'
      ? `<path d="M36,41 C30,42 26,47 29,51 C32,53 36,49 36,41 Z" fill="#171b21" opacity="0.85" />`
      : '';
  const motoguroRight =
    variety === 'showa'
      ? `<path d="M60,41 C66,42 70,47 67,51 C64,53 60,49 60,41 Z" fill="#171b21" opacity="0.85" />`
      : '';

  return `
    <svg class="koi-svg" viewBox="0 0 96 132" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="${uid}-base" x1="32" y1="16" x2="64" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="65%" stop-color="#f6f2eb" />
          <stop offset="100%" stop-color="#e7e2d9" />
        </linearGradient>
        <linearGradient id="${uid}-gold" x1="30" y1="18" x2="66" y2="94" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#fff09d" />
          <stop offset="48%" stop-color="#f5c23b" />
          <stop offset="100%" stop-color="#d18b19" />
        </linearGradient>
        <radialGradient id="${uid}-gold-sheen" cx="50%" cy="35%" r="60%">
          <stop offset="0%" stop-color="#fffce0" />
          <stop offset="100%" stop-color="#f5c23b" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="${uid}-plat" x1="30" y1="18" x2="66" y2="94" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="52%" stop-color="#e7f1f8" />
          <stop offset="100%" stop-color="#bfd2df" />
        </linearGradient>
        <radialGradient id="${uid}-plat-sheen" cx="50%" cy="32%" r="60%">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="100%" stop-color="#c9dfee" stop-opacity="0" />
        </radialGradient>
        <clipPath id="${uid}-body-clip">
          <path d="M48,14 C57,14 63,25 63,40 C63,58 57,78 52,95 C50,98 46,98 44,95 C39,78 33,58 33,40 C33,25 39,14 48,14 Z" />
        </clipPath>
        <filter id="${uid}-shadow" x="-15%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#041c22" flood-opacity="0.45" />
        </filter>
      </defs>

      <g filter="url(#${uid}-shadow)">
        <!-- Flowing forked caudal tail -->
        <path
          d="M46,93 C41,103 33,115 36,125 C41,123 45,115 48,111 C51,116 56,124 62,123 C64,113 55,102 50,93 Z"
          fill="${finColorMap[variety]}"
          opacity="0.88"
        />
        <path
          d="M47,96 C43,106 39,115 38,121 M48,96 L48,110 M49,96 C53,106 57,115 59,120"
          stroke="rgba(160, 185, 190, 0.42)"
          stroke-width="0.9"
          stroke-linecap="round"
        />

        <!-- Pectoral fins -->
        <path
          d="M36,39 C22,40 13,50 18,59 C23,64 33,58 37,51 Z"
          fill="${finColorMap[variety]}"
        />
        <path
          d="M60,39 C74,40 83,50 78,59 C73,64 63,58 59,51 Z"
          fill="${finColorMap[variety]}"
        />
        ${motoguroLeft}
        ${motoguroRight}

        <!-- Pelvic fins -->
        <path
          d="M38,65 C29,67 25,74 29,78 C33,80 39,75 41,70 Z"
          fill="${finColorMap[variety]}"
          opacity="0.82"
        />
        <path
          d="M58,65 C67,67 71,74 67,78 C63,80 57,75 55,70 Z"
          fill="${finColorMap[variety]}"
          opacity="0.82"
        />

        <!-- Delicate barbels (whiskers) -->
        <path d="M41,17 C36,18 33,22 33,25" stroke="${finColorMap[variety]}" stroke-width="1.2" stroke-linecap="round" />
        <path d="M55,17 C60,18 63,22 63,25" stroke="${finColorMap[variety]}" stroke-width="1.2" stroke-linecap="round" />

        <!-- Sculpted body + clipped markings -->
        <path
          d="M48,14 C57,14 63,25 63,40 C63,58 57,78 52,95 C50,98 46,98 44,95 C39,78 33,58 33,40 C33,25 39,14 48,14 Z"
          fill="${bodyFillMap[variety]}"
        />
        <g clip-path="url(#${uid}-body-clip)">
          ${markings}
          <!-- Subtle sunlit dorsal ridge highlight -->
          <path d="M48,18 C50,35 50,62 48,92" stroke="rgba(255,255,255,0.34)" stroke-width="3.2" stroke-linecap="round" />
        </g>

        <!-- Flowing translucent dorsal fin crest -->
        <path
          d="M48,40 C51,48 51,63 48,75 C46,64 46,48 48,40 Z"
          fill="${finColorMap[variety]}"
          opacity="0.62"
        />

        <!-- Glossy eyes -->
        <circle cx="38.2" cy="24.5" r="2.2" fill="#101418" />
        <circle cx="37.7" cy="23.8" r="0.7" fill="#ffffff" />
        <circle cx="57.8" cy="24.5" r="2.2" fill="#101418" />
        <circle cx="57.3" cy="23.8" r="0.7" fill="#ffffff" />
      </g>
    </svg>
  `;
}
