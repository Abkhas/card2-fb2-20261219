// Twelve night-market stallholders: Auntie Bao first, then the rest of the row.
// Each one has a house suit, a life total, an appetite for the plate and a line of trash talk.
export const RIVALS = [
  {
    id: 'auntie-bao', name: 'Auntie Bao', stall: 'Bao & Sons Steamer', house: 'chilli', life: 40,
    spin: 0.55, plate: 0.55, guard: 0.25, temper: 'Fierce', line: 'Spin that plate and your soup is mine, dear.',
    portrait: { skin: '#f0c39a', hair: '#3a2418', apron: '#c9452f', cap: '#f6e6c8' },
  },
  {
    id: 'uncle-tan', name: 'Uncle Tan', stall: 'Tan Wonton Cart', house: 'steam', life: 38,
    spin: 0.45, plate: 0.5, guard: 0.35, temper: 'Steady', line: 'Wonton first. Questions later.',
    portrait: { skin: '#e2b083', hair: '#5a5348', apron: '#3f7f4e', cap: '#e9d9b4' },
  },
  {
    id: 'madam-loh', name: 'Madam Loh', stall: 'Loh Plum Shop', house: 'plum', life: 41,
    spin: 0.6, plate: 0.5, guard: 0.2, temper: 'Sweet', line: 'Plum vinegar is a kind of patience.',
    portrait: { skin: '#f2cba6', hair: '#2b1a14', apron: '#8a3d8f', cap: '#f3dcb8' },
  },
  {
    id: 'granny-see', name: 'Granny See', stall: 'See Sesame Ball', house: 'sesame', life: 42,
    spin: 0.4, plate: 0.6, guard: 0.4, temper: 'Warm', line: 'You fold it wrong, you fold it twice.',
    portrait: { skin: '#e8bf96', hair: '#d8d2c6', apron: '#b8730a', cap: '#fff0cf' },
  },
  {
    id: 'cousin-yue', name: 'Cousin Yue', stall: 'Yue Lantern Grill', house: 'lantern', life: 36,
    spin: 0.65, plate: 0.55, guard: 0.15, temper: 'Giddy', line: 'Lanterns up, pockets out.',
    portrait: { skin: '#f4c79f', hair: '#1f1512', apron: '#2f9e52', cap: '#f7e9c9' },
  },
  {
    id: 'auntie-siew', name: 'Auntie Siew', stall: 'Siew Har Gow', house: 'steam', life: 39,
    spin: 0.5, plate: 0.45, guard: 0.35, temper: 'Sharp', line: 'Twenty pleats. Count them yourself.',
    portrait: { skin: '#edc09b', hair: '#3d2a1e', apron: '#1e8fd6', cap: '#f8ead0' },
  },
  {
    id: 'master-kwan', name: 'Master Kwan', stall: 'Kwan Wok Line', house: 'chilli', life: 43,
    spin: 0.5, plate: 0.6, guard: 0.3, temper: 'Proud', line: 'The wok answers only to me.',
    portrait: { skin: '#e3b58b', hair: '#2a211c', apron: '#a3281c', cap: '#efe0bd' },
  },
  {
    id: 'sister-mei', name: 'Sister Mei', stall: 'Mei Tea Shelf', house: 'plum', life: 37,
    spin: 0.55, plate: 0.5, guard: 0.3, temper: 'Cool', line: 'Tea cools. Debts do not.',
    portrait: { skin: '#f1c8a2', hair: '#241812', apron: '#6c3f8f', cap: '#f2e2c4' },
  },
  {
    id: 'old-fook', name: 'Old Fook', stall: 'Fook Rice Roll', house: 'lantern', life: 44,
    spin: 0.35, plate: 0.4, guard: 0.45, temper: 'Slow', line: 'Rice rolls reward the unhurried.',
    portrait: { skin: '#dcae86', hair: '#cfc9bd', apron: '#2c7a45', cap: '#f6e8c8' },
  },
  {
    id: 'auntie-lin', name: 'Auntie Lin', stall: 'Lin Turnip Cake', house: 'sesame', life: 38,
    spin: 0.6, plate: 0.55, guard: 0.2, temper: 'Brisk', line: 'Cake in, cake out. Spin.',
    portrait: { skin: '#f0c6a0', hair: '#33231a', apron: '#9a6a12', cap: '#f9ecd2' },
  },
  {
    id: 'nephew-han', name: 'Nephew Han', stall: 'Han Sugar Bun', house: 'chilli', life: 35,
    spin: 0.7, plate: 0.6, guard: 0.1, temper: 'Rash', line: 'Sweet now, pay later, that is me.',
    portrait: { skin: '#f3cba4', hair: '#1c1410', apron: '#b03050', cap: '#f5e5c6' },
  },
  {
    id: 'grandmother-ong', name: 'Grandmother Ong', stall: 'Ong Chive Pocket', house: 'plum', life: 46,
    spin: 0.45, plate: 0.65, guard: 0.35, temper: 'Ancient', line: 'I have spun plates before your stove was lit.',
    portrait: { skin: '#e6bb94', hair: '#e6e1d6', apron: '#7d3a86', cap: '#fdf1d8' },
  },
];

export const RIVAL_BY_ID = Object.fromEntries(RIVALS.map((rival) => [rival.id, rival]));

export function rivalAt(index) {
  return RIVALS[index % RIVALS.length];
}

export function validateRivalData() {
  const ids = new Set(RIVALS.map((rival) => rival.id));
  const houses = new Set(RIVALS.map((rival) => rival.house));
  return { rivals: RIVALS.length, uniqueIds: ids.size, houses: houses.size, ok: RIVALS.length === 12 && ids.size === 12 && houses.size === 5 };
}
