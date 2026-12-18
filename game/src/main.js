// Boot: fit the 1024x640 stage to the window, then open the title or a screenshot state.
import { mount, render, app } from './state.js';
import { bindKeys } from './input.js';
import { setupShot, shotFromQuery } from './shots.js';
import { plateClick } from './state.js';

function fit() {
  const stage = document.getElementById('stage');
  const scale = Math.min(window.innerWidth / 1024, window.innerHeight / 640);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}

function boot() {
  const stage = document.getElementById('stage');
  mount(stage);
  bindKeys();
  fit();
  window.addEventListener('resize', fit);
  const shot = shotFromQuery();
  if (shot) {
    setupShot(shot, Number(new URLSearchParams(window.location.search).get('seed') || 1));
  } else {
    app.screen = 'title';
    render();
  }
  stage.addEventListener('click', (event) => {
    if (event.target.closest('[data-plate]')) plateClick();
  });
}

boot();
