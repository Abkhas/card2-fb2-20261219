// Drawn stallholder portraits: a cap, a face, a bun of hair and an apron, coloured per rival.
export function portraitSVG(rival, size = 140) {
  const c = rival.portrait;
  const bun = rival.id.length % 3;
  return `<svg viewBox="0 0 140 140" width="${size}" height="${size}" role="img" aria-label="${rival.name}">
  <defs>
    <radialGradient id="glow-${rival.id}" cx="50%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#ffe9b0"/><stop offset="100%" stop-color="#f3c06a"/>
    </radialGradient>
  </defs>
  <rect width="140" height="140" fill="url(#glow-${rival.id})"/>
  <g opacity="0.5" fill="#fff8e6">
    <circle cx="26" cy="30" r="14"/><circle cx="118" cy="26" r="10"/><circle cx="112" cy="52" r="7"/>
  </g>
  <path d="M20 140c4-30 20-44 50-44s46 14 50 44z" fill="${c.apron}"/>
  <path d="M46 100c4 6 14 10 24 10s20-4 24-10" fill="none" stroke="#fff6de" stroke-width="4" stroke-linecap="round"/>
  <path d="M60 96h20v10H60z" fill="${c.skin}"/>
  <circle cx="70" cy="70" r="27" fill="${c.skin}"/>
  <path d="M43 68c0-18 12-28 27-28s27 10 27 28c-6-10-16-14-27-14s-21 4-27 14z" fill="${c.hair}"/>
  ${bun === 0 ? `<circle cx="70" cy="34" r="12" fill="${c.hair}"/>` : ''}
  ${bun === 1 ? `<circle cx="42" cy="52" r="11" fill="${c.hair}"/><circle cx="98" cy="52" r="11" fill="${c.hair}"/>` : ''}
  ${bun === 2 ? `<path d="M44 44h52l-6-14H50z" fill="${c.hair}"/>` : ''}
  <path d="M43 62c4-16 14-24 27-24s23 8 27 24c-8-8-17-12-27-12s-19 4-27 12z" fill="${c.cap}"/>
  <path d="M43 62h54l-4 6H47z" fill="${c.cap}" opacity="0.85"/>
  <circle cx="60" cy="72" r="3.2" fill="#2a1108"/><circle cx="80" cy="72" r="3.2" fill="#2a1108"/>
  <path d="M62 86c5 4 11 4 16 0" fill="none" stroke="#7a2a12" stroke-width="3" stroke-linecap="round"/>
  <circle cx="52" cy="82" r="5" fill="#f08a7a" opacity="0.55"/><circle cx="88" cy="82" r="5" fill="#f08a7a" opacity="0.55"/>
  ${rival.id === 'auntie-bao' ? `<path d="M104 118l10 12" stroke="#7a2a12" stroke-width="3"/><path d="M98 120c6-4 12-2 16 2" fill="none" stroke="#c9871c" stroke-width="3"/>` : ''}
</svg>`;
}

export function heroSVG(size = 190) {
  return `<svg viewBox="0 0 140 140" width="${size}" height="${size}" role="img" aria-label="you, the challenger">
  <rect width="140" height="140" fill="#d8f1ff"/>
  <path d="M20 140c4-30 20-44 50-44s46 14 50 44z" fill="#1e8fd6"/>
  <path d="M60 96h20v10H60z" fill="#f0c39a"/>
  <circle cx="70" cy="70" r="27" fill="#f0c39a"/>
  <path d="M43 66c0-18 12-28 27-28s27 10 27 28c-6-10-16-14-27-14s-21 4-27 14z" fill="#2a1a12"/>
  <path d="M40 56h60l-6-10H46z" fill="#e8402c"/>
  <circle cx="60" cy="72" r="3.2" fill="#2a1108"/><circle cx="80" cy="72" r="3.2" fill="#2a1108"/>
  <path d="M62 86c5 3 11 3 16 0" fill="none" stroke="#7a2a12" stroke-width="3" stroke-linecap="round"/>
</svg>`;
}
