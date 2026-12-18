// App state and the flow of a duel: select, play, spin, guard, order, end turn, undo, hint, pause.
import { RULES } from './config.js';
import { createCampaign, nextDuel, draftChoices, recordResult, campaignComplete } from './campaign.js';
import {
  cloneState, playToLane, playToPlate, spinPlate, guardLane, chooseOption,
  endPlayerTurn, finishRivalTurn, applyRivalPlan, incomingFor,
} from './duel.js';
import { planRivalTurn } from './rival-ai.js';
import { botPlan } from './bot.js';
import { renderTable } from './render-table.js';
import { titleHTML, victoryHTML, defeatHTML } from './render-screens.js';
import { fxSpin, fxFloat, fxDeal, fxChainPop } from './fx.js';
import { sfx } from './sound.js';

export const app = {
  screen: 'title',
  duel: null,
  campaign: null,
  selected: null,
  ghost: null,
  paused: false,
  toast: '',
  history: [],
  plan: null,
  hint: null,
  seed: 1,
  shots: false,
};

let stage = null;
let toastTimer = null;
const listeners = [];

export function onRender(fn) {
  listeners.push(fn);
}

export function mount(el) {
  stage = el;
}

export function setToast(text) {
  app.toast = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    app.toast = '';
    render();
  }, 1600);
}

export function render() {
  if (!stage) return;
  if (app.screen === 'title') stage.innerHTML = titleHTML();
  else if (app.screen === 'table') {
    app.plan = planRivalTurn(app.duel);
    stage.innerHTML = renderTable(app.duel, app);
  } else if (app.screen === 'victory') {
    stage.innerHTML = victoryHTML(app.duel, app.campaign.relicIds, app.draft);
  } else if (app.screen === 'defeat') {
    stage.innerHTML = defeatHTML(app.duel);
  }
  bind();
  for (const fn of listeners) fn(app);
}

function bind() {
  const $ = (id) => stage.querySelector(`#${id}`);
  const play = $('play');
  if (play) play.onclick = () => startCampaign();
  const again = $('again');
  if (again) again.onclick = () => startCampaign();
  const end = $('endturn');
  if (end) end.onclick = () => endTurn();
  const spin = $('spin');
  if (spin) spin.onclick = () => doSpin();
  const hint = $('hint');
  if (hint) hint.onclick = () => showHint();
  const undo = $('undo');
  if (undo) undo.onclick = () => undo();
  const pause = $('pause');
  if (pause) pause.onclick = () => togglePause();
  for (const card of stage.querySelectorAll('[data-card]')) {
    card.onclick = () => selectCard(card.dataset.card);
    card.onmouseenter = () => { app.ghost = null; };
  }
  for (const lane of stage.querySelectorAll('[data-lane-click]')) {
    lane.onclick = (event) => {
      if (event.target.closest('button')) return;
      laneClick(Number(lane.dataset.laneClick));
    };
  }
  for (const guard of stage.querySelectorAll('[data-guard]')) {
    guard.onclick = (event) => { event.stopPropagation(); doGuard(Number(guard.dataset.guard)); };
  }
  for (const option of stage.querySelectorAll('[data-option]')) {
    option.onclick = () => pickOption(Number(option.dataset.option));
  }
  for (const relic of stage.querySelectorAll('[data-relic]')) {
    relic.onclick = () => takeRelic(relic.dataset.relic);
  }
  const disc = $('disc');
  if (disc && app.spinFrom !== undefined) {
    fxSpin(disc, app.spinFrom);
    app.spinFrom = undefined;
  }
}

export function startCampaign(seed = app.seed) {
  app.seed = seed;
  app.campaign = createCampaign(seed);
  app.duel = nextDuel(app.campaign);
  app.screen = 'table';
  app.selected = null;
  app.history = [];
  app.hint = null;
  app.paused = false;
  render();
  fxDeal(stage);
  sfx.deal();
}

export function selectCard(uid) {
  if (!app.duel || app.duel.over) return;
  if (app.selected === uid) {
    app.selected = null;
    app.ghost = null;
  } else {
    app.selected = uid;
    sfx.tick();
  }
  render();
}

function snapshot() {
  app.history.push(JSON.stringify({ duel: app.duel, selected: app.selected }));
  if (app.history.length > 30) app.history.shift();
}

export function laneClick(index) {
  const duel = app.duel;
  if (!duel || duel.over) return;
  if (!app.selected) {
    setToast('Pick a card first, then a lane.');
    return;
  }
  snapshot();
  const res = playToLane(duel, 'player', app.selected, index);
  if (!res.ok) {
    app.history.pop();
    setToast(res.reason === 'broth' ? 'Not enough broth.' : 'That lane will not take it.');
    return;
  }
  app.selected = null;
  app.ghost = null;
  app.hint = null;
  sfx.play();
  fxChainPop(stage);
  render();
}

export function plateClick() {
  const duel = app.duel;
  if (!duel || duel.over || !app.selected) {
    if (!app.selected) setToast('Pick a card, then the plate.');
    return;
  }
  snapshot();
  const res = playToPlate(duel, 'player', app.selected);
  if (!res.ok) {
    app.history.pop();
    setToast(res.reason === 'plate full' ? 'The plate is full.' : 'Not enough broth.');
    return;
  }
  app.selected = null;
  app.hint = null;
  sfx.play();
  fxChainPop(stage);
  render();
}

export function doSpin() {
  const duel = app.duel;
  if (!duel || duel.over) return;
  snapshot();
  const res = spinPlate(duel, 'player');
  if (!res.ok) {
    app.history.pop();
    setToast(res.reason === 'plate empty' ? 'Nothing on the plate to spin.' : 'No spin left this turn.');
    return;
  }
  app.spinFrom = 0;
  app.spinTo = 120;
  sfx.spin();
  render();
}

export function doGuard(index) {
  const duel = app.duel;
  if (!duel || duel.over) return;
  snapshot();
  const res = guardLane(duel, 'player', index);
  if (!res.ok) {
    app.history.pop();
    setToast('Not enough broth to guard.');
    return;
  }
  sfx.guard();
  render();
}

export function pickOption(n) {
  const duel = app.duel;
  if (!duel || duel.over) return;
  snapshot();
  const res = chooseOption(duel, n);
  if (!res.ok) {
    app.history.pop();
    setToast('Not enough broth for that order.');
    return;
  }
  sfx.coin();
  render();
}

export function endTurn() {
  const duel = app.duel;
  if (!duel || duel.over || app.busy) return;
  if (!duel.optionChosen) {
    setToast('Pick 1, 2 or 3 first: the peddler wants an answer.');
    return;
  }
  const before = cloneState(duel);
  endPlayerTurn(duel);
  fxFloat(stage, 512, 300, `-${before.player.life - duel.player.life}`, '#c81f1f');
  if (duel.over) {
    app.screen = 'defeat';
    sfx.lose();
    render();
    return;
  }
  app.busy = true;
  render();
  sfx.impact();
  setTimeout(() => {
    const plan = planRivalTurn(duel);
    applyRivalPlan(duel, plan);
    finishRivalTurn(duel);
    app.busy = false;
    if (duel.over) {
      if (duel.winner === 'player') {
        app.draft = draftChoices(app.campaign);
        app.screen = 'victory';
        sfx.win();
      } else {
        app.screen = 'defeat';
        sfx.lose();
      }
    } else {
      sfx.deal();
    }
    render();
  }, 520);
}

export function takeRelic(id) {
  recordResult(app.campaign, 'player', id);
  app.campaign.draftTaken = (app.campaign.draftTaken || 0) + 1;
  if (campaignComplete(app.campaign)) {
    app.screen = 'title';
    app.duel = null;
    setToast('The whole row is yours. Play again.');
    render();
    return;
  }
  app.duel = nextDuel(app.campaign);
  app.screen = 'table';
  app.selected = null;
  app.history = [];
  render();
  fxDeal(stage);
}

export function undo() {
  const last = app.history.pop();
  if (!last) {
    setToast('Nothing to undo yet.');
    return;
  }
  const parsed = JSON.parse(last);
  app.duel = parsed.duel;
  app.selected = parsed.selected;
  app.hint = null;
  render();
}

export function showHint() {
  const duel = app.duel;
  if (!duel || duel.over) return;
  const plan = botPlan(duel);
  const first = plan[0];
  if (!first) {
    setToast('End the turn: nothing beats the plate.');
    return;
  }
  if (first.type === 'option') {
    app.hint = { option: first.n };
    setToast(`Hint: order ${first.n}.`);
  } else if (first.type === 'lane') {
    app.selected = first.uid;
    app.ghost = first.lane;
    setToast(`Hint: play that card to lane ${first.lane + 1}.`);
  } else if (first.type === 'plate') {
    app.selected = first.uid;
    setToast('Hint: put that card on the plate.');
  } else if (first.type === 'spin') {
    setToast('Hint: spin the plate.');
  } else if (first.type === 'guard') {
    setToast(`Hint: guard lane ${first.lane + 1}.`);
  }
  render();
}

export function togglePause() {
  app.paused = !app.paused;
  render();
}

export function incoming() {
  return app.duel ? incomingFor(app.duel, 'rival') : 0;
}

export function rulesLine() {
  return `End turn at ${RULES.maxRounds} rounds, higher life wins.`;
}
