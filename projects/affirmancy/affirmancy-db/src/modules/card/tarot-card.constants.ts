import { TAROT_CUPS_SEEDS } from "./tarot-cups.constants";
import { TAROT_MAJOR_ARCANA_SEEDS } from "./tarot-major-arcana.constants";
import { TAROT_PENTACLES_SEEDS } from "./tarot-pentacles.constants";
import { TAROT_SWORDS_SEEDS } from "./tarot-swords.constants";
import { TAROT_WANDS_SEEDS } from "./tarot-wands.constants";

import type { TarotCardSeed } from "./card.types";

/** The 78 tarot cards in `subjects.py` order: the major arcana, then Wands, Cups, Swords and Pentacles. */
export const TAROT_CARD_SEEDS: readonly TarotCardSeed[] = [
  ...TAROT_MAJOR_ARCANA_SEEDS,
  ...TAROT_WANDS_SEEDS,
  ...TAROT_CUPS_SEEDS,
  ...TAROT_SWORDS_SEEDS,
  ...TAROT_PENTACLES_SEEDS,
];
