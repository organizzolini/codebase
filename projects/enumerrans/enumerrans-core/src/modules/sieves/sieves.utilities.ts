// 🌎 Public Functions

/** Flags each value some s(m) takes, up to maximum + 1. */
export function reachedAliquotSums(maximum: number): Uint8Array {
  const largest = maximum + 1;
  const reached = new Uint8Array(largest + 1);
  const mark = (value: number): void => {
    if (value <= largest) reached[value] = 1;
  };

  // The Goldbach conjecture writes each even number from 8 as two distinct primes, so an odd v from 9 is 1 + p + q = s(p * q). 1, 3 and 7 are s(2), s(4) and s(8). No s(m) is 5.
  for (let odd = 1; odd <= largest; odd += 2) {
    if (odd !== 5) mark(odd);
  }

  // An even s(m) needs an even m or an odd square. An even m has s(m) >= m / 2, and m = k * k with k > 1 has s(m) > k, so these two loops reach every even value.
  const sums = divisorSumsUpTo(2 * largest);
  for (let m = 2; m <= 2 * largest; m += 2) mark(valueAt(sums, m) - m);

  const smallest = smallestPrimeFactors(largest);
  for (let k = 3; k <= largest; k += 2) {
    mark(squareDivisorSum(k, smallest) - k * k);
  }

  return reached;
}

// 🔏 Private Functions

/** sigma(n) for n = 1 to limit, indexed by n. */
function divisorSumsUpTo(limit: number): Int32Array {
  const sums = new Int32Array(limit + 1);
  for (let divisor = 1; divisor <= limit; divisor++) {
    for (let multiple = divisor; multiple <= limit; multiple += divisor) {
      sums[multiple] = valueAt(sums, multiple) + divisor;
    }
  }

  return sums;
}

/** The smallest prime factor of each n from 2 to limit, indexed by n. */
function smallestPrimeFactors(limit: number): Int32Array {
  const smallest = new Int32Array(limit + 1);
  for (let prime = 2; prime <= limit; prime++) {
    if (smallest[prime] !== 0) continue;
    for (let multiple = prime; multiple <= limit; multiple += prime) {
      if (smallest[multiple] === 0) smallest[multiple] = prime;
    }
  }

  return smallest;
}

/** sigma(k * k), from the factorization of k. */
function squareDivisorSum(k: number, smallest: Int32Array): number {
  let sum = 1;
  let rest = k;
  while (rest > 1) {
    const prime = valueAt(smallest, rest);
    let term = 1;
    while (rest % prime === 0) {
      rest /= prime;
      term = term * prime * prime + prime + 1;
    }
    sum *= term;
  }

  return sum;
}

/** The entry at index of a table that every caller keeps in range. */
function valueAt(table: ArrayLike<number>, index: number): number {
  const entry = table[index];
  if (entry === undefined) {
    throw new RangeError(`index ${index} is outside the table`);
  }

  return entry;
}
