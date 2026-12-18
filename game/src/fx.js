// Small animations: the plate spins, a damage number floats, cards are dealt, the chain tally pops.
export function fxSpin(disc, from = 0) {
  if (!disc || typeof disc.animate !== 'function') return;
  disc.animate(
    [{ transform: `rotate(${from}deg)` }, { transform: `rotate(${from + 120}deg)` }],
    { duration: 620, easing: 'cubic-bezier(.2,.9,.2,1)' },
  );
}

export function fxFloat(root, x, y, text, color) {
  if (!root) return;
  const node = document.createElement('div');
  node.className = 'floatnum';
  node.textContent = text;
  node.style.left = `${x}px`;
  node.style.top = `${y}px`;
  node.style.color = color || '#c81f1f';
  root.appendChild(node);
  setTimeout(() => node.remove(), 950);
}

export function fxDeal(root) {
  if (!root) return;
  root.querySelectorAll('.handcard').forEach((card, i) => {
    if (typeof card.animate !== 'function') return;
    card.animate(
      [{ transform: 'translateY(-90px) rotate(-12deg)', opacity: 0.2 }, { transform: 'translateY(0) rotate(0deg)', opacity: 1 }],
      { duration: 380, delay: i * 55, easing: 'cubic-bezier(.2,.9,.2,1)', fill: 'both' },
    );
  });
}

export function fxChainPop(root) {
  const sum = root && root.querySelector('#chainsum');
  if (!sum) return;
  sum.classList.remove('pop');
  void sum.offsetWidth;
  sum.classList.add('pop');
}
