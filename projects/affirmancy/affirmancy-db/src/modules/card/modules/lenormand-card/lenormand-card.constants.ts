import { LENORMAND_FIRST_SEEDS } from "./lenormand-first.constants";
import { LENORMAND_SECOND_SEEDS } from "./lenormand-second.constants";

import type { LenormandCardSeed } from "../../card.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The 38 Lenormand cards in `subjects.py` order. */
export const LENORMAND_CARD_SEEDS: readonly LenormandCardSeed[] = [
  ...LENORMAND_FIRST_SEEDS,
  ...LENORMAND_SECOND_SEEDS,
];
