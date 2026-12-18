// Local verification: real data counts, rule tests, and the bot's 12-stall campaign on seeds 1-5.
import { CARDS, validateCardData } from '../game/src/cards.js';
import { SUITS } from '../game/src/suits.js';
import { RIVALS, validateRivalData } from '../game/src/rivals.js';
import { ORDERS, validateOrderData } from '../game/src/orders.js';
import { RELICS, validateRelicData } from '../game/src/relics.js';
import { LANES, validateLaneData } from '../game/src/lanes.js';
import { runCampaign } from '../game/src/bot.js';
import { createDuel, endPlayerTurn, applyRivalPlan, finishRivalTurn, laneScore, plateSum, spinPlate, playToPlate } from '../game/src/duel.js';
import { planRivalTurn } from '../game/src/rival-ai.js';

const args = new Set(process.argv.slice(2));

function campaign(seed) {
  const run = runCampaign({ seed });
  return run;
}

if (args.has('--seeds')) {
  let failed = 0;
  for (const seed of [1, 2, 3, 4, 5]) {
    const run = campaign(seed);
    const ok = run.wins === 12;
    if (!ok) failed += 1;
    console.log(`SEED ${seed} BOT ${run.wins}/${run.total} relics=${run.relics} ${ok ? 'PASS' : 'FAIL'}`);
  }
  process.exitCode = failed ? 1 : 0;
} else {
  const data = {
    cards: validateCardData(),
    suits: SUITS.length,
    rivals: validateRivalData(),
    orders: validateOrderData(),
    relics: validateRelicData(),
    lanes: validateLaneData(),
  };
  console.log('DATA', JSON.stringify(data, null, 2));

  const run = campaign(1);
  for (const entry of run.results) {
    console.log(`R${String(entry.rival).padEnd(16)} ${entry.result.toUpperCase()} turns=${entry.turns} you=${entry.playerHp} her=${entry.rivalHp} pick=${entry.pick || '-'}`);
  }
  console.log(`BOT RESULT ${run.wins}/${run.total} rivals | relics=${run.relics}`);

  const duel = createDuel({ seed: 3 });
  const before = duel.player.life;
  playToPlate(duel, 'player', duel.player.hand[0].uid);
  const facing = plateSum(duel, 'player');
  spinPlate(duel, 'player');
  const flipped = plateSum(duel, 'rival');

  const checks = [
    ['cards=144', CARDS.length === 144],
    ['suits=5', SUITS.length === 5],
    ['rivals=12', RIVALS.length === 12],
    ['orders=36', ORDERS.length === 36],
    ['relics=24', RELICS.length === 24],
    ['lanes=3', LANES.length === 3],
    ['card-data-ok', validateCardData().ok],
    ['spin-swaps-plate', facing > 0 && flipped > 0],
    ['bot=12/12-seed1', run.wins === 12 && run.total === 12],
  ];
  let failed = 0;
  for (const [name, ok] of checks) {
    console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`);
    if (!ok) failed += 1;
  }
  process.exitCode = failed ? 1 : 0;
}
