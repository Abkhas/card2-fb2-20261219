// 36 orders: three per stallholder. Each order is the peddler's dish with a lane, a demand and a payout.
// One order is on the table each round; STEAL, PAY or REFUSE each price it differently.
const DISHES = {
  'auntie-bao': ['Double Soup Basket', 'Chilli Oil Flight', 'Pork Bun Tower'],
  'uncle-tan': ['Wonton Overflow', 'Broth Refill', 'Scallion Knot'],
  'madam-loh': ['Plum Vinegar Pair', 'Blossom Plate', 'Sour Cherry Fold'],
  'granny-see': ['Sesame Ball Dozen', 'Red Bean Ring', 'Golden Roll'],
  'cousin-yue': ['Lantern Skewer', 'Night Grill Set', 'Paper Lantern Box'],
  'auntie-siew': ['Twenty Pleats', 'Shrimp Crown', 'Steam Tower'],
  'master-kwan': ['Wok Fire Set', 'Chilli Crisp Jar', 'Smoke Plate'],
  'sister-mei': ['Tea Shelf Tray', 'Plum Pot', 'Cool Cup'],
  'old-fook': ['Rice Roll Long', 'Steam Wrap', 'Slow Plate'],
  'auntie-lin': ['Turnip Cake Stack', 'Sesame Crust', 'Cake Wheel'],
  'nephew-han': ['Sugar Bun Bag', 'Rash Order', 'Sweet Debt'],
  'grandmother-ong': ['Chive Pocket Old', 'Ancient Fold', 'Plate Of Years'],
};

const LANES = [0, 1, 2];

export const ORDERS = Object.entries(DISHES).flatMap(([rival, dishes], rivalIndex) =>
  dishes.map((dish, index) => ({
    id: `${rival}-order-${index + 1}`,
    rival,
    name: dish,
    lane: LANES[(rivalIndex + index) % 3],
    damage: 6 + ((rivalIndex + index) % 4) * 2,
    life: 2 + ((rivalIndex * 2 + index) % 3),
  })),
);

export const ORDERS_BY_RIVAL = Object.fromEntries(
  Object.keys(DISHES).map((rival) => [rival, ORDERS.filter((order) => order.rival === rival)]),
);

export function orderFor(rivalId, round) {
  const list = ORDERS_BY_RIVAL[rivalId] || ORDERS;
  return list[round % list.length];
}

/** The three numbered options for one order: cost, effect and what refusing costs. */
export function pricedOptions(order, mods) {
  const payCost = Math.max(1, 4 - (mods.pay || 0));
  const stealIncoming = Math.max(0, 4 - (mods.steal || 0));
  return [
    {
      key: 'steal', n: 1, label: 'STEAL', cost: 0,
      effect: `draw ${1 + (mods.draw || 0)} · a free plate card`,
      loss: `she gains +${stealIncoming} INCOMING`,
    },
    {
      key: 'pay', n: 2, label: 'PAY', cost: payCost,
      effect: `order: ${order.damage} damage in lane ${order.lane + 1}`,
      loss: 'none',
    },
    {
      key: 'refuse', n: 3, label: 'REFUSE', cost: 0,
      effect: 'order void · keep broth',
      loss: `you lose ${order.life} life, she gains 2 broth`,
    },
  ];
}

export function validateOrderData() {
  const ids = new Set(ORDERS.map((order) => order.id));
  return { orders: ORDERS.length, uniqueIds: ids.size, ok: ORDERS.length === 36 && ids.size === 36 };
}
