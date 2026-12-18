// Five dumpling-stall suits: one colour, one drawn glyph, one counter cycle.
// The cycle is steam > chilli > sesame > plum > lantern > steam: a lane's pair is printed on its header.
export const SUITS = [
  { id: 'steam', name: 'Steam', color: '#1e8fd6', dark: '#0d4f7a', light: '#d6efff', glyph: 'steam', beats: 'chilli' },
  { id: 'chilli', name: 'Chilli', color: '#d81b3f', dark: '#7a0f24', light: '#ffd9e1', glyph: 'chilli', beats: 'sesame' },
  { id: 'sesame', name: 'Sesame', color: '#b8730a', dark: '#6b4205', light: '#ffe8bd', glyph: 'sesame', beats: 'plum' },
  { id: 'plum', name: 'Plum', color: '#9b2fb5', dark: '#571467', light: '#f3d8fb', glyph: 'plum', beats: 'lantern' },
  { id: 'lantern', name: 'Lantern', color: '#2f9e52', dark: '#175a2c', light: '#d6f7dd', glyph: 'lantern', beats: 'steam' },
];

export const SUIT_BY_ID = Object.fromEntries(SUITS.map((suit) => [suit.id, suit]));

export function suitOf(id) {
  return SUIT_BY_ID[id] || SUITS[0];
}

export function beats(a, b) {
  return suitOf(a).beats === b;
}

const GLYPHS = {
  steam: '<path d="M6 19c0-4 4-5 4-9a4 4 0 0 1 8 0c0 3-3 4-3 7" fill="none" stroke-width="2.6"/><path d="M11 21c0-3 3-4 3-7" fill="none" stroke-width="2.2"/><circle cx="6" cy="21" r="1.6"/><circle cx="16" cy="21" r="1.6"/>',
  chilli: '<path d="M13 3c4 0 6 2 6 5 0 6-6 13-13 13 0-7 2-18 7-18z"/><path d="M12 4c-1-2 1-3 3-2" fill="none" stroke-width="2.4"/><path d="M17 6c2 1 3 3 3 5" fill="none" stroke-width="1.8"/>',
  sesame: '<ellipse cx="12" cy="12" rx="4.4" ry="8.2" transform="rotate(28 12 12)"/><circle cx="6" cy="6" r="1.7"/><circle cx="18" cy="7" r="1.7"/><circle cx="18" cy="18" r="1.7"/><circle cx="6" cy="17" r="1.7"/>',
  plum: '<g><circle cx="12" cy="6" r="3.4"/><circle cx="17.7" cy="10.2" r="3.4"/><circle cx="15.5" cy="16.8" r="3.4"/><circle cx="8.5" cy="16.8" r="3.4"/><circle cx="6.3" cy="10.2" r="3.4"/><circle cx="12" cy="12" r="1.9" fill="#fff8e6"/></g>',
  lantern: '<path d="M9 2h6v2H9z"/><path d="M8 6h8c1.6 3 1.6 9 0 12H8C6.4 15 6.4 9 8 6z"/><path d="M12 6v12M9 2v20M15 2v20" fill="none" stroke-width="1.4"/><path d="M9 20h6l-3 3z"/>',
};

/** Inline SVG markup for a suit glyph at a pixel size, filled with the suit colour. */
export function suitGlyph(id, size, color = null) {
  const suit = suitOf(id);
  const fill = color || suit.color;
  return `<svg class="glyph" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><g fill="${fill}" stroke="${fill}">${GLYPHS[suit.glyph]}</g></svg>`;
}
