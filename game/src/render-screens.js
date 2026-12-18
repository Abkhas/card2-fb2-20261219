// Title, victory, defeat and the condiment draft: every word large enough to read at 256x160.
import { RIVALS } from './rivals.js';
import { RELIC_BY_ID } from './relics.js';
import { portraitSVG, heroSVG } from './render-portraits.js';

const MECH = 'EVERY CARD HAS TWO ENDS: YOUR STEAM END AND HER CHILLI END.<br>SPIN THE LAZY SUSAN AND THEY SWAP.';

export function titleHTML() {
  return `<div class="screen title">
    <div class="keys">SPACE end turn · S spin · 1-3 order<br>H hint · U undo · P pause</div>
    <div>
      <h1><span class="a">STEAM</span> <span class="amp">&amp;</span> <span class="b">CHILLI</span></h1>
      <div class="mech">${MECH}</div>
      <div class="sub">3 LANES · BROTH · LANTERNS · 144 CARDS · 12 AUNTIES · 36 ORDERS · 24 CONDIMENTS</div>
      <button class="play" id="play">PLAY ▸</button>
    </div>
    <div class="heroes">
      <div class="p">${portraitSVG(RIVALS[0], 200)}</div>
      <div class="p">${heroSVG(200)}</div>
    </div>
  </div>`;
}

export function victoryHTML(state, relics, picks) {
  const rival = RIVALS[state.rivalIndex];
  const draft = picks.map((id) => {
    const relic = RELIC_BY_ID[id];
    return `<button class="draft" data-relic="${id}"><div class="dn">${relic.name}</div><div class="dt">${relic.text}</div></button>`;
  }).join('');
  return `<div class="screen victory">
    <div class="flourish">${Array.from({ length: 6 }, (_, i) => `<div class="steamcloud" style="left:${140 + i * 130}px;top:${360 + (i % 3) * 40}px;animation-delay:${i * 0.3}s"></div>`).join('')}</div>
    <div>
      <div class="bigword">VICTORY</div>
      <div class="stats">${rival.name.toUpperCase()} FELL TO <b>${state.lastResolve ? state.lastResolve.total : 0}</b> IN ROUND <b>${state.round}</b> · YOU HOLD <b>${Math.max(0, state.player.life)}</b> LIFE</div>
      <div class="sub" style="font-size:20px;font-weight:800;margin-top:6px">TAKE ONE CONDIMENT INTO THE NEXT STALL</div>
      <div class="draftrow">${draft}</div>
    </div>
  </div>`;
}

export function defeatHTML(state) {
  const rival = RIVALS[state.rivalIndex];
  const last = state.lastResolve || { total: 0, side: 'rival', chainDamage: 0, plateDamage: 0, laneDamage: 0 };
  return `<div class="screen defeat">
    <div class="flourish">${Array.from({ length: 5 }, (_, i) => `<div class="steamcloud" style="left:${180 + i * 150}px;top:${400 + (i % 2) * 40}px;animation-delay:${i * 0.4}s;opacity:.7"></div>`).join('')}</div>
    <div>
      <div class="bigword">DEFEAT</div>
      <div class="bigloss" style="margin-top:8px">−${last.total}<small>HER ANSWER: ${last.chainDamage} CHAIN + ${last.plateDamage} PLATE + ${last.laneDamage} LANES</small></div>
      <div class="stats" style="font-size:26px;margin-top:8px">${rival.name.toUpperCase()} KEPT THE STALL IN ROUND <b>${state.round}</b> · SHE STANDS AT <b>${Math.max(0, state.rival.life)}</b> LIFE</div>
      <div style="display:flex;gap:40px;justify-content:center;margin-top:12px">
        <div style="width:150px;height:150px">${portraitSVG(rival, 150)}</div>
        <div style="width:150px;height:150px">${heroSVG(150)}</div>
      </div>
      <button class="play" id="again" style="margin-top:18px">DUEL AGAIN ▸</button>
    </div>
  </div>`;
}
