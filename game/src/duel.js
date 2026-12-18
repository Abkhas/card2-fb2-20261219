// The duel engine: broth, the two-ended plate, the spin, lane contests, chains and orders.
// Everything here is plain data so the bot can clone a position and try a move.
import { RULES } from './config.js';
import { RIVALS, rivalAt } from './rivals.js';
import { buildDeck, endOf } from './cards.js';
import { LANES, fallLanterns } from './lanes.js';
import { makeRng } from './random.js';
import { beats } from './suits.js';
import { modsFrom } from './relics.js';
import { orderFor, pricedOptions } from './orders.js';

export function rivalLifeOf(rival, mods) {
  return Math.round(rival.life * 2.5) - (mods.rivalLife || 0);
}

export function playerLifeOf(mods) {
  return RULES.playerLife + (mods.life || 0);
}

export function createDuel({ rivalIndex = 0, seed = 1, relicIds = [] }) {
  const rival = rivalAt(rivalIndex);
  const mods = modsFrom(relicIds);
  const rng = makeRng((seed * 7919 + rivalIndex * 131 + 17) >>> 0);
  const playerDeck = buildDeck(seed + rivalIndex * 3, rng);
  const rivalDeck = buildDeck(seed + rivalIndex * 5 + 1, rng);
  const state = {
    seed,
    rivalIndex,
    rivalId: rival.id,
    rng: rng.save(),
    round: 0,
    turn: 'player',
    player: {
      life: playerLifeOf(mods),
      broth: RULES.brothStart + (mods.start || 0),
      hand: playerDeck.splice(0, RULES.handSize + (mods.handSize || 0)),
      deck: playerDeck,
      discard: [],
      mods,
      house: 'steam',
    },
    rival: {
      life: rivalLifeOf(rival, mods),
      broth: RULES.brothStart,
      hand: rivalDeck.splice(0, RULES.handSize),
      deck: rivalDeck,
      discard: [],
      mods: modsFrom([]),
      house: rival.house,
    },
    lanes: LANES.map((lane) => ({ your: null, her: null, guardYou: 0, guardHer: 0, lanternYou: 0, lanternHer: 0 })),
    plate: [],
    chain: { cards: [], total: 0, arithmetic: '0' },
    herChain: { cards: [], total: 0, arithmetic: '0' },
    spins: 0,
    order: null,
    options: [],
    optionChosen: null,
    incoming: 0,
    log: [],
    over: false,
    winner: null,
    history: [],
    lastResolve: null,
  };
  startRound(state);
  return state;
}

export function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}

function rngOf(state) {
  const rng = makeRng(state.rng);
  return rng;
}

function saveRng(state, rng) {
  state.rng = rng.save();
}

export function draw(state, side, n) {
  const me = state[side];
  for (let i = 0; i < n; i += 1) {
    if (me.deck.length === 0) {
      me.deck = me.discard.splice(0);
    }
    const card = me.deck.shift();
    if (card) me.hand.push(card);
  }
}

export function lanternBroth(state, side) {
  return state.lanes.reduce((sum, lane) => sum + (side === 'player' ? lane.lanternYou : lane.lanternHer), 0);
}

export function startRound(state) {
  state.round += 1;
  const rng = rngOf(state);
  const fallen = fallLanterns(rng, state.round);
  for (const drop of fallen) {
    const lane = state.lanes[drop.lane];
    if (drop.owner === 'player') lane.lanternYou += 1;
    else lane.lanternHer += 1;
  }
  saveRng(state, rng);
  const rival = rivalAt(state.rivalIndex);
  state.order = orderFor(rival.id, state.round - 1);
  state.options = pricedOptions(state.order, state.player.mods);
  state.optionChosen = null;
  const handSize = RULES.handSize + (state.player.mods.handSize || 0);
  while (state.player.hand.length < handSize) draw(state, 'player', 1);
  while (state.rival.hand.length < RULES.handSize) draw(state, 'rival', 1);
  state.player.broth = Math.min(RULES.brothMax, state.player.broth + RULES.brothPerTurn + (state.player.mods.broth || 0) + lanternBroth(state, 'player'));
  state.rival.broth = Math.min(RULES.brothMax, state.rival.broth + RULES.brothPerTurn + lanternBroth(state, 'rival'));
  state.turn = 'player';
  state.spins = 0;
  state.chain = { cards: [], total: 0, arithmetic: '0' };
  state.herChain = { cards: [], total: 0, arithmetic: '0' };
  state.log.push({ kind: 'round', round: state.round, fallen: fallen.length });
  return state;
}

export function chainOf(state, side) {
  return side === 'player' ? state.chain : state.herChain;
}

export function recomputeChain(state, side) {
  const chain = chainOf(state, side);
  const mods = state[side].mods;
  const values = chain.cards.map((entry) => endOf(entry.card, entry.live).value);
  const links = Math.max(0, values.length - 1);
  const chainBonus = links * (RULES.chainBonus + (mods.chain || 0));
  let twins = 0;
  for (let i = 1; i < values.length; i += 1) if (values[i] === values[i - 1]) twins += 1;
  const twinBonus = twins * (RULES.twinBonus + (mods.twin || 0));
  const sum = values.reduce((a, b) => a + b, 0);
  const total = sum + chainBonus + twinBonus;
  const parts = values.map(String);
  if (links > 0) parts.push(`CHAIN +${chainBonus}`);
  if (twins > 0) parts.push(`TWIN +${twinBonus}`);
  chain.total = total;
  chain.arithmetic = parts.length ? `${parts.join(' + ')} = ${total}` : '0';
  return chain;
}

export function canPlay(state, side, card) {
  const me = state[side];
  const end = endOf(card, side === 'player' ? 'steam' : 'chilli');
  return me.broth >= end.cost;
}

export function playToLane(state, side, uid, laneIndex) {
  if (state.over) return { ok: false, reason: 'duel over' };
  const me = state[side];
  const index = me.hand.findIndex((card) => card.uid === uid);
  if (index < 0) return { ok: false, reason: 'not in hand' };
  const card = me.hand[index];
  const live = side === 'player' ? 'steam' : 'chilli';
  const end = endOf(card, live);
  if (me.broth < end.cost) return { ok: false, reason: 'broth' };
  const lane = state.lanes[laneIndex];
  const slot = side === 'player' ? 'your' : 'her';
  if (lane[slot]) me.discard.push(lane[slot]);
  me.broth -= end.cost;
  me.hand.splice(index, 1);
  lane[slot] = { ...card, live };
  chainOf(state, side).cards.push({ card: { ...card }, live, where: { lane: laneIndex } });
  recomputeChain(state, side);
  return { ok: true, card, end, lane: laneIndex };
}

export function playToPlate(state, side, uid) {
  if (state.over) return { ok: false, reason: 'duel over' };
  const me = state[side];
  const index = me.hand.findIndex((card) => card.uid === uid);
  if (index < 0) return { ok: false, reason: 'not in hand' };
  const limit = RULES.plateSlots + (state.player.mods.plateSlots || 0);
  if (state.plate.length >= limit) return { ok: false, reason: 'plate full' };
  const card = me.hand[index];
  const live = side === 'player' ? 'steam' : 'chilli';
  const end = endOf(card, live);
  if (me.broth < end.cost) return { ok: false, reason: 'broth' };
  me.broth -= end.cost;
  me.hand.splice(index, 1);
  state.plate.push({ ...card, live });
  chainOf(state, side).cards.push({ card: { ...card }, live, where: { plate: true } });
  recomputeChain(state, side);
  return { ok: true, card, end };
}

export function spinCost(state, side) {
  return Math.max(0, RULES.spinCost - (state[side].mods.spin || 0));
}

export function canSpin(state, side) {
  return state.spins < 1 && state[side].broth >= spinCost(state, side) && state.plate.length > 0;
}

export function spinPlate(state, side) {
  if (state.spins >= 1) return { ok: false, reason: 'spun' };
  if (state.plate.length === 0) return { ok: false, reason: 'plate empty' };
  const cost = spinCost(state, side);
  if (state[side].broth < cost) return { ok: false, reason: 'broth' };
  state[side].broth -= cost;
  state.spins += 1;
  for (const entry of state.plate) entry.live = entry.live === 'steam' ? 'chilli' : 'steam';
  return { ok: true, flipped: state.plate.length };
}

export function guardLane(state, side, laneIndex) {
  const me = state[side];
  if (me.broth < RULES.guardCost) return { ok: false, reason: 'broth' };
  me.broth -= RULES.guardCost;
  const lane = state.lanes[laneIndex];
  const add = RULES.guardValue + (me.mods.guard || 0);
  if (side === 'player') lane.guardYou += add;
  else lane.guardHer += add;
  return { ok: true, add };
}

export function chooseOption(state, n) {
  if (state.optionChosen) return { ok: false, reason: 'already chosen' };
  const option = state.options.find((entry) => entry.n === n);
  if (!option) return { ok: false, reason: 'no option' };
  const mods = state.player.mods;
  if (option.key === 'pay') {
    if (state.player.broth < option.cost) return { ok: false, reason: 'broth' };
    state.player.broth -= option.cost;
    state.rival.life -= state.order.damage + (mods.order || 0);
  } else if (option.key === 'steal') {
    draw(state, 'player', RULES.stealDraw + (mods.draw || 0));
    const limit = RULES.plateSlots + (mods.plateSlots || 0);
    const lifted = state.player.hand.pop();
    if (lifted && state.plate.length < limit) state.plate.push({ ...lifted, live: 'steam' });
    else if (lifted) state.player.hand.push(lifted);
    state.rival.pendingIncoming = (state.rival.pendingIncoming || 0) + Math.max(0, RULES.stealIncoming - (mods.steal || 0));
  } else {
    state.player.life -= state.order.life;
    state.rival.broth = Math.min(RULES.brothMax, state.rival.broth + RULES.refuseBrothGain);
  }
  state.optionChosen = option.key;
  state.log.push({ kind: 'order', key: option.key, name: state.order.name });
  return { ok: true, option };
}

export function laneScore(state, laneIndex) {
  const lane = state.lanes[laneIndex];
  const def = LANES[laneIndex];
  const mods = state.player.mods;
  const yourEnd = lane.your ? endOf(lane.your, 'steam') : null;
  const herEnd = lane.her ? endOf(lane.her, 'chilli') : null;
  const yourValue = (yourEnd ? yourEnd.value : 0) + lane.lanternYou * (1 + (mods.lantern || 0));
  const herValue = (herEnd ? herEnd.value : 0) + lane.lanternHer;
  let winner = null;
  if (yourEnd && herEnd && beats(yourEnd.suit, herEnd.suit) && herEnd.suit === def.loses) winner = 'player';
  else if (yourEnd && herEnd && beats(herEnd.suit, yourEnd.suit) && herEnd.suit === def.beats) winner = 'rival';
  else if (yourValue > herValue) winner = 'player';
  else if (herValue > yourValue) winner = 'rival';
  const diff = Math.abs(yourValue - herValue);
  return { yourValue, herValue, winner, diff, guardYou: lane.guardYou, guardHer: lane.guardHer };
}

export function plateSum(state, side) {
  const live = side === 'player' ? 'steam' : 'chilli';
  return state.plate.reduce((sum, entry) => {
    if (entry.live !== live) return sum;
    let value = endOf(entry, live).value;
    if (side === 'player') {
      const mods = state.player.mods;
      if (live === 'steam') value += mods.steam || 0;
      if (live === 'chilli') value += mods.chilli || 0;
    }
    return sum + value;
  }, 0);
}

export function incomingFor(state, side = 'rival') {
  const other = side === 'rival' ? 'player' : 'rival';
  const chain = chainOf(state, side);
  let total = chain.total + plateSum(state, side);
  for (let i = 0; i < state.lanes.length; i += 1) {
    const score = laneScore(state, i);
    if (score.winner === side) total += 2 + (state[side].mods.laneWin || 0);
  }
  total += state[side].pendingIncoming || 0;
  if (other === 'player') return total;
  return total;
}

export function resolveSide(state, side) {
  const other = side === 'player' ? 'rival' : 'player';
  const chain = chainOf(state, side);
  const mods = state[side].mods;
  const chainDamage = chain.total;
  const plateDamage = plateSum(state, side) + (mods.plate || 0);
  let laneDamage = 0;
  let laneBroth = 0;
  for (let i = 0; i < state.lanes.length; i += 1) {
    const score = laneScore(state, i);
    if (score.winner === side) {
      laneDamage += 2 + (mods.laneWin || 0);
      laneBroth += mods.laneBroth || 0;
    }
  }
  const pending = state[side].pendingIncoming || 0;
  state[side].pendingIncoming = 0;
  const total = chainDamage + plateDamage + laneDamage + pending;
  state[other].life -= total;
  state[side].broth = Math.min(RULES.brothMax, state[side].broth + laneBroth);
  state.lastResolve = { side, chainDamage, plateDamage, laneDamage, pending, total, chain: chain.arithmetic };
  state.log.push({ kind: 'resolve', side, total });
  if (state[other].life <= 0) {
    state.over = true;
    state.winner = side;
  }
  return { chainDamage, plateDamage, laneDamage, pending, total };
}

export function endPlayerTurn(state) {
  if (state.over) return state;
  resolveSide(state, 'player');
  if (state.over) return state;
  state.turn = 'rival';
  state.chain = { cards: [], total: 0, arithmetic: '0' };
  return state;
}

export function closeRound(state) {
  state.turn = 'player';
  state.spins = 0;
  if (!state.over) startRound(state);
  return state;
}

export function applyRivalPlan(state, plan) {
  for (const move of plan.plays || []) {
    if (move.target === 'plate') playToPlate(state, 'rival', move.uid);
    else playToLane(state, 'rival', move.uid, move.target);
  }
  if (plan.spin) spinPlate(state, 'rival');
  if (typeof plan.guard === 'number') guardLane(state, 'rival', plan.guard);
  return state;
}

export function finishRivalTurn(state) {
  if (state.over) return state;
  resolveSide(state, 'rival');
  if (state.over) return state;
  state.herChain = { cards: [], total: 0, arithmetic: '0' };
  if (state.round >= RULES.maxRounds) {
    state.over = true;
    state.winner = state.player.life >= state.rival.life ? 'player' : 'rival';
    return state;
  }
  closeRound(state);
  return state;
}

export function validateDuelData() {
  const rival = RIVALS[0];
  return { rivalLife: rivalLifeOf(rival, modsFrom([])), playerLife: playerLifeOf(modsFrom([])), ok: RIVALS.length === 12 };
}
