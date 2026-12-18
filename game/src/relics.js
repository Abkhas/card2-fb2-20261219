// 24 condiments: relics drafted after each won duel, each one a printed modifier in the duel engine.
export const RELICS = [
  { id: 'broth-jar', name: 'Old Broth Jar', text: '+1 broth every turn', mods: { broth: 1 } },
  { id: 'oiled-cloth', name: 'Oiled Cloth', text: 'SPIN costs 1 less broth', mods: { spin: 1 } },
  { id: 'bamboo-guard', name: 'Bamboo Guard', text: 'GUARD gives +2 more', mods: { guard: 2 } },
  { id: 'chain-chopsticks', name: 'Chain Chopsticks', text: 'CHAIN bonus +1 a link', mods: { chain: 1 } },
  { id: 'twin-spoon', name: 'Twin Spoon', text: 'TWIN bonus +2', mods: { twin: 2 } },
  { id: 'lantern-string', name: 'Lantern String', text: 'each lantern +1 lane value', mods: { lantern: 1 } },
  { id: 'plum-lacquer', name: 'Plum Lacquer', text: 'plate damage +2', mods: { plate: 2 } },
  { id: 'extra-teacup', name: 'Extra Teacup', text: 'draw 1 more each turn', mods: { draw: 1 } },
  { id: 'counter-coin', name: 'Counter Coin', text: 'counter win deals +2', mods: { counter: 2 } },
  { id: 'haggler-token', name: 'Haggler Token', text: 'PAY an order costs 2 less', mods: { pay: 2 } },
  { id: 'quiet-hands', name: 'Quiet Hands', text: 'STEAL costs her 2 less INCOMING', mods: { steal: 2 } },
  { id: 'second-belly', name: 'Second Belly', text: '+8 life at the start', mods: { life: 8 } },
  { id: 'hot-kettle', name: 'Hot Kettle', text: 'start with +3 broth', mods: { start: 3 } },
  { id: 'wide-plate', name: 'Wide Plate', text: 'the plate holds 4 cards', mods: { plateSlots: 1 } },
  { id: 'lane-bell', name: 'Lane Bell', text: 'lane wins deal +1', mods: { laneWin: 1 } },
  { id: 'big-sleeve', name: 'Big Sleeve', text: 'hand size +1', mods: { handSize: 1 } },
  { id: 'chilli-thread', name: 'Chilli Thread', text: 'chilli ends +1 on your plate', mods: { chilli: 1 } },
  { id: 'steam-lid', name: 'Steam Lid', text: 'steam ends +1 on your plate', mods: { steam: 1 } },
  { id: 'night-till', name: 'Night Till', text: '+2 broth when you win a lane', mods: { laneBroth: 2 } },
  { id: 'paper-menu', name: 'Paper Menu', text: 'orders deal +2 damage', mods: { order: 2 } },
  { id: 'auntie-favour', name: "Auntie's Favour", text: 'she starts with 6 less life', mods: { rivalLife: 6 } },
  { id: 'steady-tray', name: 'Steady Tray', text: 'GUARD absorbs 2 more', mods: { guard: 2 } },
  { id: 'wok-spark', name: 'Wok Spark', text: 'TWIN bonus +2, CHAIN +1', mods: { twin: 2, chain: 1 } },
  { id: 'grand-ledger', name: 'Grand Ledger', text: 'win a duel: +1 broth and +2 plate damage', mods: { broth: 1, plate: 2 } },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((relic) => [relic.id, relic]));

export const EMPTY_MODS = {
  broth: 0, spin: 0, guard: 0, chain: 0, twin: 0, lantern: 0, plate: 0, draw: 0,
  counter: 0, pay: 0, steal: 0, life: 0, start: 0, plateSlots: 0, laneWin: 0,
  handSize: 0, chilli: 0, steam: 0, laneBroth: 0, order: 0, rivalLife: 0,
};

export function modsFrom(relicIds) {
  const mods = { ...EMPTY_MODS };
  for (const id of relicIds) {
    const relic = RELIC_BY_ID[id];
    if (!relic) continue;
    for (const [key, value] of Object.entries(relic.mods)) mods[key] = (mods[key] || 0) + value;
  }
  return mods;
}

export function validateRelicData() {
  const ids = new Set(RELICS.map((relic) => relic.id));
  const keys = new Set(RELICS.flatMap((relic) => Object.keys(relic.mods)));
  return { relics: RELICS.length, uniqueIds: ids.size, modKeys: keys.size, ok: RELICS.length === 24 && ids.size === 24 };
}
