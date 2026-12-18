// Seeded randomness: every deal, lanternfall and rival choice replays from one integer,
// and the state is a single number so an undo can put it back exactly.
export function makeRng(seed) {
  const rng = {
    a: seed >>> 0,
    next() {
      this.a = (this.a + 0x6d2b79f5) >>> 0;
      let t = this.a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    int(n) {
      return Math.floor(this.next() * n);
    },
    save() {
      return this.a;
    },
    load(a) {
      this.a = a >>> 0;
    },
  };
  return rng;
}

export function shuffle(list, rng) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = rng.int(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function pick(list, rng) {
  return list[rng.int(list.length)];
}
