// The table: the stallholder on top with face-up NEXT and THEN cards, three lanes, the lazy Susan
// in the middle, printed chain arithmetic, three priced orders and your fanned hand.
import { endOf } from './cards.js';
import { LANES } from './lanes.js';
import { suitOf, suitGlyph } from './suits.js';
import { cardHTML, emptySlotHTML } from './render-cards.js';
import { portraitSVG } from './render-portraits.js';
import { laneScore, plateSum, incomingFor, canSpin, spinCost, chainOf } from './duel.js';
import { RIVALS } from './rivals.js';

const LANE_X = [8, 342, 686];
const LANE_W = [330, 340, 330];

function headline(state) {
  if (state.over) return 'THE DUEL IS OVER';
  if (!state.optionChosen) return `PEDDLER'S ORDER <em>${state.order.name.toUpperCase()}</em> — PICK 1, 2 OR 3`;
  const mine = plateSum(state, 'player');
  const hers = plateSum(state, 'rival');
  if (canSpin(state, 'player') && hers > mine) return `SHE HOLDS <em>${hers}</em> ON THE PLATE — SPIN OR LOSE IT`;
  if (mine > 0) return `THE PLATE FACES YOU FOR <em>${mine}</em> — SPIN TO KEEP IT`;
  return `YOUR CHAIN DEALS <em>${state.chain.total}</em> — END TURN TO STRIKE`;
}

function intentBanner(state, plan) {
  const first = plan.plays && plan.plays[0];
  if (!first) return `NEXT: <b>GUARD UP</b><br>COUNTER: <i>SPIN</i> / <i>GUARD</i>`;
  const card = state.rival.hand.find((entry) => entry.uid === first.uid);
  const where = first.target === 'plate' ? 'THE PLATE' : `LANE ${first.target + 1}`;
  const suit = card ? suitOf(endOf(card, 'chilli').suit).name.toUpperCase() : '';
  const value = card ? endOf(card, 'chilli').value : 0;
  return `NEXT: <b>${suit} ${value}</b><br>IN ${where}<br>COUNTER: <i>SPIN</i> / <i>GUARD</i>`;
}

function laneHTML(state, index) {
  const lane = state.lanes[index];
  const def = LANES[index];
  const score = laneScore(state, index);
  const beatSuit = suitOf(def.beats);
  const loseSuit = suitOf(def.loses);
  const herCard = lane.her ? cardHTML(lane.her, { size: 'small', live: 'chilli' }) : emptySlotHTML('HER END', 'width:80px;height:110px');
  const yourCard = lane.your ? cardHTML(lane.your, { size: 'small', live: 'steam' }) : emptySlotHTML('YOUR END', 'width:80px;height:110px');
  const lanterns = [];
  for (let i = 0; i < lane.lanternYou; i += 1) lanterns.push('<span class="dot"></span>');
  for (let i = 0; i < lane.lanternHer; i += 1) lanterns.push('<span class="dot" style="background:radial-gradient(circle at 50% 40%,#ffd75e,#a8121c 70%)"></span>');
  const verdict = score.winner === 'player'
    ? `<div class="verdict" style="color:#157a3c">YOURS</div><div class="diff" style="color:#157a3c">+${score.diff}</div>`
    : score.winner === 'rival'
      ? `<div class="verdict" style="color:#c81f1f">HERS</div><div class="diff" style="color:#c81f1f">+${score.diff}</div>`
      : `<div class="verdict" style="color:#8a5a20">LEVEL</div><div class="diff" style="color:#8a5a20">0</div>`;
  return `<div class="lane" style="left:${LANE_X[index]}px;width:${LANE_W[index]}px" data-lane-click="${index}">
    <div class="head">
      <span class="name">${def.name.toUpperCase()}</span>
      <span class="rule">${suitGlyph(beatSuit.id, 12)}${suitGlyph(loseSuit.id, 12)} ${beatSuit.name.toUpperCase()} BEATS ${loseSuit.name.toUpperCase()}</span>
    </div>
    <div class="slots">
      <div class="slotcard her"><span class="slotlab">HER END</span>${herCard}</div>
      <div class="mid"><div class="vs">${score.yourValue} VS ${score.herValue}</div>${verdict}</div>
      <div class="slotcard you"><span class="slotlab">YOUR END</span>${yourCard}</div>
    </div>
    ${lane.guardYou ? `<span class="guardbadge">GUARD ${lane.guardYou}</span>` : ''}
    <div class="lanternrow">${lanterns.join('')}
      <button class="gbtn" data-guard="${index}">GUARD 1</button></div>
  </div>`;
}

function susanHTML(state) {
  const mine = plateSum(state, 'player');
  const hers = plateSum(state, 'rival');
  const cards = state.plate.map((entry, i) => {
    const angle = -14 + i * 14;
    const offset = -30 + i * 30;
    return `<div class="pcard" style="transform:translateX(${offset}px) rotate(${angle}deg)">
      ${cardHTML(entry, { size: 'tiny', live: entry.live, showName: false, tag: entry.live === 'steam' ? 'YOURS' : 'HERS' })}
    </div>`;
  }).join('');
  const cost = spinCost(state, 'player');
  const disabled = canSpin(state, 'player') ? '' : 'disabled';
  return `<div class="susan" style="left:${LANE_X[1]}px;width:${LANE_W[1]}px">
    <div class="head"><span class="name">THE LAZY SUSAN</span><span class="rule">SPIN ${cost}</span></div>
    <div class="disc" id="disc" data-plate="1">
      <div class="platecards">${cards}</div>
    </div>
    <div class="side">
      <div class="tot">YOURS <b style="color:#157a3c">${mine}</b></div>
      <div class="tot">HERS <b style="color:#c81f1f">${hers}</b></div>
      <button class="spinbtn" id="spin" ${disabled}>SPIN ↻ ${cost}</button>
    </div>
    <div class="hintline">Upright end is yours. SPIN flips them all.</div>
  </div>`;
}

function handHTML(state, app) {
  const me = state.player;
  const n = me.hand.length;
  const spread = Math.min(90, 560 / Math.max(1, n));
  const cards = me.hand.map((card, i) => {
    const left = 0 + i * spread;
    const rot = (i - (n - 1) / 2) * 4.5;
    const lift = app.selected === card.uid ? ' lift' : '';
    return `<div class="handslot" style="left:${left}px;transform:rotate(${rot}deg)">${cardHTML(card, {
      cls: `handcard${lift}`,
      data: `data-card="${card.uid}"`,
    })}</div>`;
  }).join('');
  const ghost = app.ghost !== null && app.ghost !== undefined
    ? `<div class="ghost" style="left:${LANE_X[app.ghost] + 238}px;top:240px;width:80px;height:110px"></div>`
    : '';
  return `<div class="handzone">
    <div class="meter"><div class="lab">YOUR LIFE</div><div class="num">${Math.max(0, me.life)}</div><div class="sub">BROTH <b>${me.broth}</b></div></div>
    <div class="handcards">${cards}</div>
    <div class="tools"><button id="hint" title="hint (H)">?</button><button id="undo" title="undo (U)">↶</button><button id="pause" title="pause (P)">❚❚</button></div>
    <button class="endbtn" id="endturn">END TURN ▸</button>
    ${ghost}
  </div>`;
}

function ordersHTML(state) {
  const options = state.options.map((option) => {
    const chosen = state.optionChosen === option.key;
    const disabled = state.optionChosen ? 'disabled' : '';
    return `<button class="opt ${chosen ? 'chosen' : ''}" data-option="${option.n}" ${disabled}>
      <span class="n">${option.n}</span>
      <div class="k">${option.label}${option.cost ? ` · ${option.cost} BROTH` : ' · FREE'}</div>
      <div class="e">${option.effect}</div>
      <div class="l">refuse: ${option.loss}</div>
    </button>`;
  }).join('');
  return `<div class="orders">${options}</div>`;
}

function chainHTML(state) {
  const chain = chainOf(state, 'player');
  return `<div class="chainstrip">
    <span class="lab">CHAIN</span>
    <span class="sum" id="chainsum">${chain.arithmetic}</span>
    <span class="dmg">DAMAGE <b>${chain.total}</b></span>
  </div>`;
}

export function renderTable(state, app) {
  const rival = RIVALS[state.rivalIndex];
  const plan = app.plan || { plays: [] };
  const incoming = incomingFor(state, 'rival');
  const me = state.player;
  const next = state.rival.hand[0];
  const then = state.rival.hand[1];
  return `<div class="vignette"></div>
  <div class="lanterns">${Array.from({ length: 9 }, (_, i) => `<span style="left:${40 + i * 118}px;animation-delay:${(i % 4) * 0.4}s"></span>`).join('')}</div>
  <div class="topbar">
    <div class="chip">${portraitSVG(rival, 34)}</div>
    <div class="who">${rival.name}</div>
    <div class="headline">${headline(state)}</div>
    <div class="counts">DECK <b>${me.deck.length}</b> · DISCARD <b>${me.discard.length}</b></div>
  </div>
  <div class="rivalzone">
    <div class="portrait">${portraitSVG(rival, 112)}</div>
    <div class="rivalname">${rival.name.toUpperCase()}<small>${rival.stall}</small></div>
    <div class="intent">
      <div class="slot"><span class="lab">NEXT</span>${next ? cardHTML(next, { size: 'small', live: 'chilli', showName: false }) : ''}</div>
      <div class="slot then" style="left:92px"><span class="lab">THEN</span>${then ? cardHTML(then, { size: 'small', live: 'chilli', showName: false }) : ''}</div>
      <div class="banner">${intentBanner(state, plan)}</div>
    </div>
    <div class="incoming"><div class="lab">INCOMING</div><div class="num">${incoming}</div><div class="dash"></div></div>
    <div class="life"><div class="lab">HER LIFE</div><div class="num ${state.rival.life <= 20 ? 'hot' : ''}">${Math.max(0, state.rival.life)}</div></div>
  </div>
  <div class="board">${laneHTML(state, 0)}${susanHTML(state)}${laneHTML(state, 2)}</div>
  ${chainHTML(state)}
  ${ordersHTML(state)}
  ${handHTML(state, app)}
  ${app.paused ? '<div class="paused"><div class="box"><h2>PAUSED</h2><p>Press P to carry on. Hint H, undo U, end turn Space.</p></div></div>' : ''}
  <div class="toast ${app.toast ? 'on' : ''}">${app.toast || ''}</div>`;
}
