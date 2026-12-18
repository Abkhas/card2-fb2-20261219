// The stallholder's brain: read the plate, take a lane she can hold, guard where she is losing.
import { RULES } from './config.js';
import { endOf } from './cards.js';
import { beats } from './suits.js';
import { laneScore, plateSum, canPlay, spinCost } from './duel.js';

export function planRivalTurn(state) {
  const rival = state.rival;
  const house = rival.house;
  const plan = { plays: [], spin: false, guard: null };
  let broth = rival.broth;

  const plateSteam = plateSum(state, 'player');
  const plateChilli = plateSum(state, 'rival');
  const spinAt = spinCost(state, 'rival');
  if (state.plate.length > 0 && state.spins < 1 && broth >= spinAt && plateChilli + 2 >= plateSteam) {
    plan.spin = true;
    broth -= spinAt;
  }

  const hand = rival.hand.slice();
  const picks = [];
  for (const card of hand) {
    const end = endOf(card, 'chilli');
    if (end.cost > broth) continue;
    let best = null;
    for (let i = 0; i < state.lanes.length; i += 1) {
      const lane = state.lanes[i];
      if (lane.her) continue;
      const score = laneScore(state, i);
      let value = end.value - score.yourValue;
      if (beats(end.suit, state.lanes[i].your ? endOf(state.lanes[i].your, 'steam').suit : 'none')) value += 5;
      if (end.suit === house) value += 2;
      if (end.suit === lane.beats) value += 1;
      if (!best || value > best.value) best = { target: i, value, cost: end.cost };
    }
    const plateValue = end.value - 2 + (end.suit === house ? 1 : 0);
    if (!best || plateValue > best.value + 2) best = { target: 'plate', value: plateValue, cost: end.cost };
    if (best) picks.push({ card, ...best });
  }
  picks.sort((a, b) => b.value - a.value);
  for (const item of picks) {
    if (plan.plays.length >= 2) break;
    if (item.cost > broth) continue;
    if (item.target !== 'plate' && state.lanes[item.target].her) continue;
    if (item.target === 'plate' && state.plate.length >= RULES.plateSlots) continue;
    plan.plays.push({ uid: item.card.uid, target: item.target });
    broth -= item.cost;
  }

  let worst = null;
  for (let i = 0; i < state.lanes.length; i += 1) {
    const score = laneScore(state, i);
    if (score.winner === 'player' && (!worst || score.diff > worst.diff)) worst = { lane: i, diff: score.diff };
  }
  if (worst && broth >= RULES.guardCost && state.lanes[worst.lane].her) plan.guard = worst.lane;
  return plan;
}

export function rivalChoices(state) {
  return planRivalTurn(state);
}
