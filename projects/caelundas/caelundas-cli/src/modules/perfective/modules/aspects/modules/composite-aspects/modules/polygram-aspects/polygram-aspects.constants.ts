import {
  symbolByQuintupleAspect,
  symbolBySextupleAspect,
} from "../../../../symbol-aspects.constants";

import type { Polygram } from "./polygram-aspects.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Every star pattern, its positions in order around the zodiac. */
export const POLYGRAM_ASPECTS: readonly Polygram[] = [
  // ⭐ Five bodies 72° apart
  {
    aspectTag: "Quintuple Aspect",
    shape: {
      edges: [
        [0, 1, "quintile"],
        [1, 2, "quintile"],
        [2, 3, "quintile"],
        [3, 4, "quintile"],
        [0, 4, "quintile"],
      ],
      name: "pentagram",
      size: 5,
    },
    symbol: symbolByQuintupleAspect.pentagram,
  },
  // 🔯 Two grand trines 60° apart
  {
    aspectTag: "Sextuple Aspect",
    shape: {
      edges: [
        [0, 1, "sextile"],
        [1, 2, "sextile"],
        [2, 3, "sextile"],
        [3, 4, "sextile"],
        [4, 5, "sextile"],
        [0, 5, "sextile"],
        [0, 2, "trine"],
        [2, 4, "trine"],
        [0, 4, "trine"],
        [1, 3, "trine"],
        [3, 5, "trine"],
        [1, 5, "trine"],
      ],
      name: "hexagram",
      size: 6,
    },
    symbol: symbolBySextupleAspect.hexagram,
  },
];
