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

/** Every seeding service in dependency order; later steps read earlier rows. */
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
