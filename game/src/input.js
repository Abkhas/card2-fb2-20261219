// Keyboard: space ends the turn, S spins, G guards the hovered lane, 1-3 pick an order, H hint, U undo, P pause.
import { endTurn, doSpin, doGuard, pickOption, showHint, undo, togglePause, selectCard, app } from './state.js';

export function bindKeys() {
  window.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      endTurn();
      return;
    }
    const key = event.key.toLowerCase();
    if (key === 's') doSpin();
    else if (key === 'g') doGuard(app.guardLane || 0);
    else if (key === 'h') showHint();
    else if (key === 'u') undo();
    else if (key === 'p') togglePause();
    else if (key === 'escape') selectCard(null);
    else if (['1', '2', '3'].includes(key)) pickOption(Number(key));
    else if (/^[4-9]$/.test(key)) {
      const index = Number(key) - 4;
      const card = app.duel && app.duel.player.hand[index];
      if (card) selectCard(card.uid);
    }
  });
}
