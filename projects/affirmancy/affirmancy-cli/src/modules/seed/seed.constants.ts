import {
  AstrologyService,
  BodyService,
  CardService,
  ChristianityService,
  ElementService,
  GrammarService,
  HandService,
  KabbalahService,
  SubjectService,
} from "@codebase/affirmancy-db";

import type { SeedStep } from "./seed.types";

// ♟️ Constants

/**
 * Every seeding service of `affirmancy-db`, in dependency order. Foreign keys
 * point backwards, but the astrology tables link to elements and metals, so the
 * order is not the module order: steps 1 to 5 each read rows an earlier step
 * wrote, by name, and fail naming the row that is missing. Body and hand read
 * the astrology rows; Christianity and grammar read nothing but the categories.
 * The database package documents the same order under "Seeding order".
 */
export const SEED_STEPS: readonly SeedStep[] = [
  { name: "subject categories", service: SubjectService },
  { name: "elements, colors and materials", service: ElementService },
  { name: "astrology", service: AstrologyService },
  { name: "Kabbalah, chakras and runes", service: KabbalahService },
  { name: "tarot and Lenormand cards", service: CardService },
  { name: "body regions", service: BodyService },
  { name: "hand regions", service: HandService },
  { name: "Christianity", service: ChristianityService },
  { name: "grammar", service: GrammarService },
];
