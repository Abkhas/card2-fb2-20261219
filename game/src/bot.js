// The player's brain, used by the campaign test and the hint button: a small beam over the turn's
// plays, scored after the stallholder's answer.
import { RULES } from './config.js';
import { endOf } from './cards.js';
import {
  cloneState, playToLane, playToPlate, spinPlate, guardLane, chooseOption,
  endPlayerTurn, finishRivalTurn, resolveSide, laneScore, plateSum, canSpin, applyRivalPlan, createDuel,
} from './duel.js';
import { planRivalTurn } from './rival-ai.js';
import { createCampaign, draftChoices, recordResult, campaignComplete } from './campaign.js';

function heldLanes(state) {
  let held = 0;
  for (let i = 0; i < state.lanes.length; i += 1) if (laneScore(state, i).winner === 'player') held += 1;
  return held;
}

function lightEval(state) {
  return state.chain.total + plateSum(state, 'player') * 1.1 + heldLanes(state) * 3.5 - state.player.broth * 0.15;
}

function fullEval(state) {
  const mine = state.player.life;
  const hers = state.rival.life;
  if (state.over) return state.winner === 'player' ? 9999 + mine : -9999 - hers;
  return (hers - mine) * 1 + plateSum(state, 'player') * 0.8 + heldLanes(state) * 2 + state.player.broth * 0.2;
}

function movesFor(state) {
  const moves = [];
  const me = state.player;
  for (const card of me.hand) {
    const cost = endOf(card, 'steam').cost;
    if (cost > me.broth) continue;
    for (let lane = 0; lane < state.lanes.length; lane += 1) {
      if (!state.lanes[lane].your) moves.push({ type: 'lane', uid: card.uid, lane });
    }
    const limit = RULES.plateSlots + (me.mods.plateSlots || 0);
    if (state.plate.length < limit) moves.push({ type: 'plate', uid: card.uid });
  }
  if (canSpin(state, 'player')) moves.push({ type: 'spin' });
  for (let lane = 0; lane < state.lanes.length; lane += 1) {
    if (me.broth >= RULES.guardCost) moves.push({ type: 'guard', lane });
  }
  return moves;
}

export function applyMove(state, move) {
  if (move.type === 'lane') return playToLane(state, 'player', move.uid, move.lane);
  if (move.type === 'plate') return playToPlate(state, 'player', move.uid);
  if (move.type === 'spin') return spinPlate(state, 'player');
  if (move.type === 'guard') return guardLane(state, 'player', move.lane);
  return { ok: false };
}

function greedyTail(state) {
  for (let step = 0; step < 3; step += 1) {
    const moves = movesFor(state);
    if (moves.length === 0) break;
    let best = null;
    for (const move of moves) {
      const probe = cloneState(state);
      const res = applyMove(probe, move);
      if (!res.ok) continue;
      const value = lightEval(probe);
      if (!best || value > best.value) best = { move, value };
    }
    if (!best) break;
    applyMove(state, best.move);
  }
  return state;
}

function finishForScore(state) {
  resolveSide(state, 'player');
  if (state.over) return state;
  state.turn = 'rival';
  applyRivalPlan(state, planRivalTurn(state));
  finishRivalTurn(state);
  return state;
}

export function chooseOrder(state) {
  const me = state.player;
  const pay = state.options.find((option) => option.key === 'pay');
  const steal = state.options.find((option) => option.key === 'steal');
  const facing = plateSum(state, 'player');
  if (pay && me.broth >= pay.cost + 1 && state.rival.life <= 40) return 2;
  if (steal && facing >= 5) return 1;
  if (pay && me.broth >= pay.cost + 3) return 2;
  return 3;
}

export function botPlan(state) {
  const actions = [];
  const working = cloneState(state);
  if (!working.optionChosen) {
    const n = chooseOrder(working);
    chooseOption(working, n);
    actions.push({ type: 'option', n });
  }
  let beam = [{ state: working, moves: [] }];
  for (let depth = 0; depth < 2; depth += 1) {
    const next = [];
    for (const node of beam) {
      for (const move of movesFor(node.state)) {
        const child = cloneState(node.state);
        const res = applyMove(child, move);
        if (!res.ok) continue;
        next.push({ state: child, moves: [...node.moves, move] });
      }
    }
    if (next.length === 0) break;
    next.sort((a, b) => lightEval(b.state) - lightEval(a.state));
    beam = next.slice(0, 6);
  }
  let best = null;
  for (const node of beam) {
    const probe = greedyTail(cloneState(node.state));
    finishForScore(probe);
    const value = fullEval(probe);
    if (!best || value > best.value) best = { value, moves: node.moves };
  }
  if (best) actions.push(...best.moves);
  return actions;
}

export function playTurn(state) {
  const actions = botPlan(state);
  const working = cloneState(state);
  for (const action of actions) {
    if (action.type === 'option') chooseOption(working, action.n);
    else applyMove(working, action);
  }
  return { state: working, actions };
}

export function runCampaign({ seed = 1 } = {}) {
  const campaign = createCampaign(seed);
  const results = [];
  while (!campaignComplete(campaign)) {
    const state = nextDuelState(campaign);
    let guard = 0;
    while (!state.over && guard < 40) {
      guard += 1;
      const turn = playTurn(state);
      Object.assign(state, turn.state);
      if (state.over) break;
      endPlayerTurn(state);
      if (state.over) break;
      state.turn = 'rival';
      applyRivalPlan(state, planRivalTurn(state));
      finishRivalTurn(state);
    }
    const pick = draftChoices(campaign)[0];
    recordResult(campaign, state.winner, state.winner === 'player' ? pick : null);
    results.push({
      rival: campaign.history[campaign.history.length - 1].rival,
      result: state.winner === 'player' ? 'victory' : 'defeat',
      turns: state.round,
      playerHp: state.player.life,
      rivalHp: state.rival.life,
      deckSize: campaign.relicIds.length,
      pick: state.winner === 'player' ? pick : null,
    });
  }
  const wins = results.filter((entry) => entry.result === 'victory').length;
  return { results, wins, total: results.length, relics: campaign.relicIds.length };
}

function nextDuelState(campaign) {
  return createDuel({ rivalIndex: campaign.rivalIndex, seed: campaign.seed + campaign.rivalIndex, relicIds: campaign.relicIds });
}
