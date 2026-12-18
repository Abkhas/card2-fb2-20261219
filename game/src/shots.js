// Deterministic states for the four screenshots: the same duel, built move by move from a seed.
import { app, render } from './state.js';
import { createCampaign, draftChoices } from './campaign.js';
import {
  createDuel, chooseOption, playToLane, playToPlate, applyRivalPlan,
  endPlayerTurn, finishRivalTurn,
} from './duel.js';
import { planRivalTurn as planRival } from './rival-ai.js';
import { botPlan } from './bot.js';

function rivalPlays(state) {
  applyRivalPlan(state, planRival(state));
}

function botPlays(state) {
  for (const action of botPlan(state)) {
    if (action.type === 'option') chooseOption(state, action.n);
    else if (action.type === 'lane') playToLane(state, 'player', action.uid, action.lane);
    else if (action.type === 'plate') playToPlate(state, 'player', action.uid);
  }
}

export function setupShot(name, seed = 1) {
  app.shots = true;
  app.seed = seed;
  if (name === 'title' || !name) {
    app.screen = 'title';
    app.duel = null;
    render();
    return;
  }
  const campaign = createCampaign(seed);
  app.campaign = campaign;

  if (name === 'cover') {
    const duel = createDuel({ rivalIndex: 0, seed });
    duel.player.broth = 12;
    duel.rival.broth = 12;
    rivalPlays(duel);
    if (!duel.lanes[0].her && duel.rival.hand[0]) playToLane(duel, 'rival', duel.rival.hand[0].uid, 0);
    if (!duel.lanes[2].her && duel.rival.hand[1]) playToLane(duel, 'rival', duel.rival.hand[1].uid, 2);
    chooseOption(duel, 2);
    const mine = duel.player.hand;
    if (mine[0]) playToLane(duel, 'player', mine[0].uid, 1);
    if (mine[1]) playToPlate(duel, 'player', mine[1].uid);
    if (mine[2]) playToPlate(duel, 'player', mine[2].uid);
    if (duel.plate[1]) duel.plate[1].live = 'chilli';
    while (duel.player.hand.length < 6 && duel.player.deck.length) duel.player.hand.push(duel.player.deck.shift());
    duel.player.broth = 5;
    app.duel = duel;
    app.screen = 'table';
    app.selected = mine[3] ? mine[3].uid : null;
    app.ghost = 0;
    app.paused = false;
    app.history = [];
    render();
    return;
  }

  if (name === 'victory') {
    let duel = null;
    for (let attempt = 0; attempt < 10 && !duel; attempt += 1) {
      const trial = createDuel({ rivalIndex: 0, seed: seed + attempt });
      let guard = 0;
      while (!trial.over && guard < 30) {
        guard += 1;
        botPlays(trial);
        endPlayerTurn(trial);
        if (trial.over) break;
        rivalPlays(trial);
        finishRivalTurn(trial);
      }
      if (trial.over && trial.winner === 'player') duel = trial;
    }
    app.duel = duel || createDuel({ rivalIndex: 0, seed });
    app.draft = draftChoices(campaign);
    app.screen = 'victory';
    render();
    return;
  }

  if (name === 'defeat') {
    let duel = null;
    for (let attempt = 0; attempt < 10 && !duel; attempt += 1) {
      const trial = createDuel({ rivalIndex: 0, seed: seed + attempt });
      botPlays(trial);
      endPlayerTurn(trial);
      if (trial.over) { duel = trial; break; }
      rivalPlays(trial);
      finishRivalTurn(trial);
      trial.player.life = 9 + attempt;
      while (!trial.over && trial.round < 10) {
        endPlayerTurn(trial);
        if (trial.over) break;
        rivalPlays(trial);
        finishRivalTurn(trial);
      }
      if (trial.over && trial.winner === 'rival') duel = trial;
    }
    app.duel = duel || createDuel({ rivalIndex: 0, seed });
    app.screen = 'defeat';
    render();
    return;
  }

  app.screen = 'title';
  render();
}

export function shotFromQuery() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}
