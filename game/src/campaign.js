// The night-market campaign: twelve stalls in a row, a condiment drafted after every win.
import { RIVALS } from './rivals.js';
import { RELICS } from './relics.js';
import { createDuel } from './duel.js';
import { makeRng, shuffle } from './random.js';

export function createCampaign(seed = 1, relicIds = []) {
  return { seed, rivalIndex: 0, relicIds: relicIds.slice(), wins: 0, losses: 0, history: [] };
}

export function nextDuel(campaign) {
  return createDuel({ rivalIndex: campaign.rivalIndex, seed: campaign.seed + campaign.rivalIndex, relicIds: campaign.relicIds });
}

export function draftChoices(campaign) {
  const rng = makeRng((campaign.seed * 31 + campaign.rivalIndex * 97 + 5) >>> 0);
  const owned = new Set(campaign.relicIds);
  const pool = RELICS.filter((relic) => !owned.has(relic.id));
  return shuffle(pool, rng).slice(0, 3).map((relic) => relic.id);
}

export function recordResult(campaign, winner, relicId = null) {
  campaign.history.push({ rival: RIVALS[campaign.rivalIndex].name, winner, round: campaign.rivalIndex + 1 });
  if (winner === 'player') {
    campaign.wins += 1;
    if (relicId) campaign.relicIds.push(relicId);
    campaign.rivalIndex += 1;
  } else {
    campaign.losses += 1;
  }
  return campaign;
}

export function campaignComplete(campaign) {
  return campaign.rivalIndex >= RIVALS.length;
}
