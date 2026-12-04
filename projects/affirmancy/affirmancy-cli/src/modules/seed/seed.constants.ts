import {
  AstrologyService,
  BodyService,
  CardService,
  ChakraService,
  ChristianityService,
  ElementService,
  GrammarService,
  HandService,
  KabbalahService,
  KabbalahWorldService,
  MusicService,
  RuneService,
  SolfeggioService,
} from "@codebase/affirmancy-db";

import type { SeedStep } from "./seed.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Every seeding service in dependency order; later steps read earlier rows. */
export const SEED_STEPS: readonly SeedStep[] = [
  { name: "Kabbalah worlds", service: KabbalahWorldService },
  { name: "elements, colors and materials", service: ElementService },
  { name: "astrology", service: AstrologyService },
  { name: "Solfeggio tones", service: SolfeggioService },
  { name: "chakras", service: ChakraService },
  { name: "Sefirot and Hebrew letters", service: KabbalahService },
  { name: "runes", service: RuneService },
  { name: "tarot and Lenormand cards", service: CardService },
  { name: "body regions", service: BodyService },
  { name: "hand regions", service: HandService },
  { name: "Christianity", service: ChristianityService },
  { name: "pitches and the Guidonian hand", service: MusicService },
  { name: "grammar", service: GrammarService },
];
