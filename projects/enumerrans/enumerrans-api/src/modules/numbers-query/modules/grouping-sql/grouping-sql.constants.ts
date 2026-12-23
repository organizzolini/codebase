// 🔐 Private Constants

// 🔑 Public Constants

/** Each power-of-ten bucket's start that `bucketBoundsOf` accepts; 0 is `below-1`. */
export const POWER_OF_TEN_STARTS: readonly number[] = [
  0,
  1,
  ...Array.from({ length: 14 }, (_, index) => 10 ** (index + 1) + 1),
];
