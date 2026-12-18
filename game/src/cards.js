// 144 two-ended cards: 12 night-market recipes x 12 folds. The steam end carries the fold's rank,
// the chilli end carries its mirror (13 - rank), so every card is strong one way and weak the other.
import { SUITS, suitOf } from './suits.js';
import { RULES } from './config.js';
import { shuffle } from './random.js';

export const RECIPES = [
  { id: 'xiaolong', name: 'Xiaolong', suit: 'steam', chilliSuit: 'chilli', steam: 'soup dumpling', chilli: 'chilli oil dumpling' },
  { id: 'hargow', name: 'Har Gow', suit: 'steam', chilliSuit: 'plum', steam: 'shrimp dumpling', chilli: 'plum-sauce dumpling' },
  { id: 'wonton', name: 'Wonton', suit: 'chilli', chilliSuit: 'steam', steam: 'wonton in broth', chilli: 'chilli wonton' },
  { id: 'baozi', name: 'Baozi', suit: 'steam', chilliSuit: 'sesame', steam: 'steamed bun', chilli: 'sesame bun' },
  { id: 'jiaozi', name: 'Jiaozi', suit: 'sesame', chilliSuit: 'plum', steam: 'pan-fried dumpling', chilli: 'plum vinegar dumpling' },
  { id: 'shumai', name: 'Shumai', suit: 'chilli', chilliSuit: 'sesame', steam: 'open dumpling', chilli: 'sesame shumai' },
  { id: 'turnip', name: 'Turnip Cake', suit: 'plum', chilliSuit: 'lantern', steam: 'turnip cake', chilli: 'lantern cake' },
  { id: 'sesameball', name: 'Sesame Ball', suit: 'sesame', chilliSuit: 'steam', steam: 'sesame ball', chilli: 'steam-puffed ball' },
  { id: 'radish', name: 'Radish Bun', suit: 'steam', chilliSuit: 'lantern', steam: 'radish bun', chilli: 'lantern bun' },
  { id: 'chive', name: 'Chive Pocket', suit: 'lantern', chilliSuit: 'chilli', steam: 'chive pocket', chilli: 'chilli pocket' },
  { id: 'rice', name: 'Rice Roll', suit: 'lantern', chilliSuit: 'plum', steam: 'rice roll', chilli: 'plum rice roll' },
  { id: 'sugar', name: 'Sugar Bun', suit: 'plum', chilliSuit: 'sesame', steam: 'sugar bun', chilli: 'sesame sugar bun' },
];

export const FOLDS = [
  'Steam', 'Silver', 'Double', 'Crescent', 'Golden', 'Jade',
  'Pearl', 'Lucky', 'Crimson', 'Royal', 'Dragon', 'Celestial',
];

export function costFor(value) {
  if (value <= 2) return 1;
  if (value <= 4) return 2;
  return 3;
}

function makeCard(recipe, foldIndex, rank) {
  const suit = suitOf(recipe.suit);
  const chilliSuit = suitOf(recipe.chilliSuit);
  return {
    id: `${recipe.id}-${rank}`,
    index: recipe.index * 12 + rank - 1,
    name: `${FOLDS[foldIndex]} ${recipe.name}`,
    recipe: recipe.id,
    steam: { suit: suit.id, value: Math.ceil(rank / 2), cost: costFor(Math.ceil(rank / 2)), label: recipe.steam },
    chilli: { suit: chilliSuit.id, value: 7 - Math.ceil(rank / 2), cost: costFor(7 - Math.ceil(rank / 2)), label: recipe.chilli },
  };
}

export const CARDS = RECIPES.flatMap((recipe, recipeIndex) => {
  const entry = { ...recipe, index: recipeIndex };
  return FOLDS.map((_, foldIndex) => makeCard(entry, foldIndex, foldIndex + 1));
});

export const CARD_BY_ID = Object.fromEntries(CARDS.map((card) => [card.id, card]));

export function cardName(card) {
  return card.name;
}

export function endOf(card, live) {
  return live === 'chilli' ? card.chilli : card.steam;
}

export function instantiate(card, live = 'steam', uid = null) {
  const def = typeof card === 'string' ? CARD_BY_ID[card] : card;
  return { ...def, live, uid: uid || `${def.id}-${live}-${Math.floor(Math.random() * 1e9)}` };
}

export function buildDeck(seed, rng) {
  return shuffle(CARDS.map((card) => instantiate(card, 'steam', `${card.id}-d${seed}`)), rng);
}

export function buildPot(seed, rng, extraIds = []) {
  const base = buildDeck(seed, rng);
  const extra = extraIds.map((id) => instantiate(id, 'steam', `${id}-x${seed}`));
  return shuffle([...base, ...extra], rng);
}

export function validateCardData() {
  const ids = new Set(CARDS.map((card) => card.id));
  const names = new Set(CARDS.map((card) => card.name));
  const suits = new Set(CARDS.map((card) => card.steam.suit));
  const valuesOk = CARDS.every((card) => card.steam.value + card.chilli.value === 7 && card.steam.value >= 1 && card.steam.value <= 6);
  return {
    cards: CARDS.length,
    uniqueIds: ids.size,
    uniqueNames: names.size,
    suits: suits.size,
    valuesMirror: valuesOk,
    deckSize: RULES.deckSize,
    ok: CARDS.length === 144 && ids.size === 144 && names.size === 144 && suits.size === 5 && valuesOk,
  };
}
