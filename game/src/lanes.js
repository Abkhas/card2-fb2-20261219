// Three stall lanes. Each lane prints its own counter pair: a card of suit A beats suit B in that lane,
// whatever the values, and the pair is drawn as two suit icons on the lane header.
export const LANES = [
  { id: 0, name: 'Bamboo Basket', short: 'BAMBOO', beats: 'chilli', loses: 'steam', icon: 'basket' },
  { id: 1, name: 'Wonton Tray', short: 'WONTON', beats: 'sesame', loses: 'plum', icon: 'tray' },
  { id: 2, name: 'Tea Shelf', short: 'TEA', beats: 'plum', loses: 'lantern', icon: 'shelf' },
];

export function laneOf(index) {
  return LANES[index] || LANES[0];
}

/** Lanternfall: one or two lanes light at the start of a round, handed out alternately. */
export function fallLanterns(rng, round) {
  const lanes = rng.next() < 0.55 ? [rng.int(3)] : [rng.int(3), (rng.int(3) + 1 + rng.int(2)) % 3];
  const unique = [...new Set(lanes)];
  const owner = round % 2 === 0 ? 'player' : 'rival';
  return unique.map((lane) => ({ lane, owner }));
}

export function validateLaneData() {
  return { lanes: LANES.length, ok: LANES.length === 3 };
}
