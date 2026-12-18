// Tuning constants for the whole duel: lives, broth, spin, guard, chain, orders.
export const RULES = {
  playerLife: 100,
  handSize: 5,
  brothStart: 4,
  brothPerTurn: 2,
  brothMax: 20,
  spinCost: 2,
  guardCost: 1,
  guardValue: 4,
  chainBonus: 3,
  twinBonus: 4,
  plateSlots: 3,
  laneCount: 3,
  maxRounds: 10,
  counterBonus: 2,
  lanternPerLane: 1,
  stealDraw: 1,
  stealPlate: 3,
  stealIncoming: 4,
  payCost: 4,
  payDamage: 6,
  refuseLifeLoss: 2,
  refuseBrothGain: 2,
  deckSize: 144,
};

export const ZONES = {
  width: 1024,
  height: 640,
  topBar: { y: 0, h: 52 },
  rival: { y: 52, h: 152 },
  board: { y: 204, h: 186 },
  chain: { y: 390, h: 42 },
  options: { y: 432, h: 58 },
  hand: { y: 490, h: 150 },
};

export const COLORS = {
  table: '#fff3d6',
  tableDeep: '#f6dfae',
  ink: '#3a1d12',
  inkSoft: '#6d4530',
  paper: '#fffaf0',
  gold: '#c9871c',
  red: '#d81b3f',
  green: '#157a3c',
};
