/**
 * A random handful, without repeats.
 *
 * Run this on the client, after mount. Picking during render either freezes one
 * handful into the server's HTML or disagrees with it at hydration.
 */
export function pickSome<T>(from: readonly T[], count: number): T[] {
  const pool = [...from];
  const picked: T[] = [];
  while (pool.length && picked.length < count) {
    picked.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  return picked;
}
