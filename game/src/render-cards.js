// Card faces: one live end upright (suit glyph, value, cost) and the other end upside down.
import { endOf } from './cards.js';
import { suitOf, suitGlyph } from './suits.js';

const ART = {
  steam: '<svg viewBox="0 0 48 48"><g fill="none" stroke="#ffffff" stroke-linecap="round" stroke-width="4"><path d="M14 40c0-8 7-9 7-17a6 6 0 0 1 12 0c0 6-5 7-5 12"/><path d="M26 41c0-6 5-7 5-12"/></g></svg>',
  chilli: '<svg viewBox="0 0 48 48"><path d="M28 6c8 0 12 4 12 10 0 12-12 26-26 26 0-14 4-36 14-36z" fill="#ffffff"/><path d="M24 8c-2-4 2-6 6-4" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/></svg>',
  sesame: '<svg viewBox="0 0 48 48"><ellipse cx="24" cy="24" rx="9" ry="16" transform="rotate(28 24 24)" fill="#ffffff"/><circle cx="12" cy="12" r="3.4" fill="#ffffff"/><circle cx="36" cy="14" r="3.4" fill="#ffffff"/><circle cx="36" cy="36" r="3.4" fill="#ffffff"/><circle cx="12" cy="34" r="3.4" fill="#ffffff"/></svg>',
  plum: '<svg viewBox="0 0 48 48"><g fill="#ffffff"><circle cx="24" cy="12" r="6.8"/><circle cx="35.4" cy="20.4" r="6.8"/><circle cx="31" cy="33.6" r="6.8"/><circle cx="17" cy="33.6" r="6.8"/><circle cx="12.6" cy="20.4" r="6.8"/><circle cx="24" cy="24" r="3.8" fill="#ffe9b8"/></g></svg>',
  lantern: '<svg viewBox="0 0 48 48"><path d="M18 4h12v4H18z" fill="#ffffff"/><path d="M16 12h16c3.2 6 3.2 18 0 24H16c-3.2-6-3.2-18 0-24z" fill="#ffffff"/><path d="M18 40h12l-6 6z" fill="#ffffff"/></svg>',
};

const SIZES = { small: 'small', tiny: 'tiny', big: 'big' };

export function cardHTML(card, { size = '', live = 'steam', flipped = false, showName = true, tag = '', cls = '', style = '', data = '' } = {}) {
  const up = endOf(card, live);
  const down = endOf(card, live === 'steam' ? 'chilli' : 'steam');
  const suitUp = suitOf(up.suit);
  const suitDown = suitOf(down.suit);
  const sizeCls = SIZES[size] || '';
  return `<div class="card ${sizeCls} ${cls}" style="${style}" ${data}>
    <div class="face ${flipped ? 'flipped' : ''}">
      <div class="band" style="background:${suitUp.color}"></div>
      <span class="g tl">${suitGlyph(up.suit, size === 'tiny' ? 15 : size === 'small' ? 17 : 21)}</span>
      <span class="v tl" style="color:${suitUp.dark}">${up.value}</span>
      <span class="cost">${up.cost}</span>
      <span class="art">${ART[suitUp.glyph]}</span>
      <span class="g br">${suitGlyph(down.suit, size === 'tiny' ? 13 : size === 'small' ? 15 : 18)}</span>
      <span class="v br" style="color:${suitDown.dark}">${down.value}</span>
      ${showName ? `<span class="name">${card.name}</span>` : ''}
      ${tag ? `<span class="tag ${tag === 'YOURS' ? 'you' : 'her'}">${tag}</span>` : ''}
    </div>
  </div>`;
}

export function cardBackHTML(style = '', cls = '') {
  return `<div class="card ${cls}" style="${style}"><div class="face"><div class="band" style="background:#7d1a12"></div>
    <span class="art" style="left:50%;top:50%;margin:-24px 0 0 -24px;width:48px;height:48px;opacity:.8">${ART.lantern}</span>
    <span class="name">STEAM &amp; CHILLI</span></div></div>`;
}

export function emptySlotHTML(label, style = '') {
  return `<div class="card" style="background:rgba(255,255,255,0.45);border:3px dashed rgba(150,90,30,0.55);${style}">
    <div class="face" style="display:grid;place-items:center;color:#a8763c;font-size:10px;font-weight:800;letter-spacing:.06em">${label}</div></div>`;
}
