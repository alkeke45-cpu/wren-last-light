// A tiny seeded RNG (mulberry32) so the painted grain, the gull's idle hops and the
// dust motes are the same on every run with the same seed. Nothing here touches the
// DOM or the clock: give it a seed, get a stream.
export function makeRandom(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one of `items` with the seeded stream. */
export function pick(random, items) {
  return items[Math.floor(random() * items.length)];
}
