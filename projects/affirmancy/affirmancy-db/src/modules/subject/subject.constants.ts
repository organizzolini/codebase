import { AstrologyAspect } from "../astrology/modules/astrology-aspect/astrology-aspect.entity";
import { AstrologyAsteroid } from "../astrology/modules/astrology-asteroid/astrology-asteroid.entity";
import { AstrologyHouse } from "../astrology/modules/astrology-house/astrology-house.entity";
import { AstrologyNode } from "../astrology/modules/astrology-node/astrology-node.entity";
import { AstrologyPlanet } from "../astrology/modules/astrology-planet/astrology-planet.entity";
import { AstrologySign } from "../astrology/modules/astrology-sign/astrology-sign.entity";
import { Modality } from "../astrology/modules/modality/modality.entity";
import { Polarity } from "../astrology/modules/polarity/polarity.entity";
import { Weekday } from "../astrology/modules/weekday/weekday.entity";
import { BodyRegion } from "../body/body-region.entity";
import { LenormandCard } from "../card/modules/lenormand-card/lenormand-card.entity";
import { TarotCard } from "../card/modules/tarot-card/tarot-card.entity";
import { AngelicChoir } from "../christianity/modules/angelic-choir/angelic-choir.entity";
import { Sin } from "../christianity/modules/sin/sin.entity";
import { Virtue } from "../christianity/modules/virtue/virtue.entity";
import { Color } from "../element/modules/color/color.entity";
import { Element } from "../element/modules/element/element.entity";
import { Gemstone } from "../element/modules/gemstone/gemstone.entity";
import { KabbalahWorld } from "../element/modules/kabbalah-world/kabbalah-world.entity";
import { Metal } from "../element/modules/metal/metal.entity";
import { NumberSubject } from "../element/modules/number-subject/number-subject.entity";
import { HandPhalanx } from "../hand/modules/hand-phalanx/hand-phalanx.entity";
import { HandRegion } from "../hand/modules/hand-region/hand-region.entity";
import { PalmLine } from "../hand/modules/palm-line/palm-line.entity";
import { Chakra } from "../kabbalah/modules/chakra/chakra.entity";
import { HebrewLetter } from "../kabbalah/modules/hebrew-letter/hebrew-letter.entity";
import { Rune } from "../kabbalah/modules/rune/rune.entity";
import { Sefirah } from "../kabbalah/modules/sefirah/sefirah.entity";
import { Solfeggio } from "../kabbalah/modules/solfeggio/solfeggio.entity";

import type { SubjectDetail } from "./modules/subject-detail/subject-detail.entity";
import type { SubjectCategorySeed } from "./subject.types";

// ♟️ Constants

/** Every subject category: 22 from `subjects.py`, then 7 new. */
export const SUBJECT_CATEGORY_SEEDS: readonly SubjectCategorySeed[] = [
  { name: "Tarot Card" },
  { name: "Lenormand" },
  { name: "Astrology Sign" },
  { name: "Astrology Planet" },
  { name: "Astrology Node" },
  { name: "Astrology Asteroid" },
  { name: "Astrology Aspect" },
  { name: "Astrology House" },
  { name: "Modality" },
  { name: "Polarity" },
  { name: "Chakra" },
  { name: "Rune" },
  { name: "Sephiroth" },
  { name: "Hebrew Letter" },
  { name: "Kabbalah World" },
  { name: "Solfeggio" },
  { name: "Weekday" },
  { name: "Element" },
  { name: "Color" },
  { name: "Gemstone" },
  { name: "Metal" },
  { name: "Number" },
  { name: "Body Region" },
  { name: "Hand Region" },
  { name: "Hand Phalanx" },
  { name: "Palm Line" },
  { name: "Sin" },
  { name: "Virtue" },
  { name: "Angelic Choir" },
];

/** The category each typed table holds, checked by `seedDetail`. */
export const SUBJECT_DETAIL_CATEGORY_SLUGS: ReadonlyMap<
  new () => SubjectDetail,
  string
> = new Map<new () => SubjectDetail, string>([
  [AngelicChoir, "angelic-choir"],
  [AstrologyAspect, "astrology-aspect"],
  [AstrologyAsteroid, "astrology-asteroid"],
  [AstrologyHouse, "astrology-house"],
  [AstrologyNode, "astrology-node"],
  [AstrologyPlanet, "astrology-planet"],
  [AstrologySign, "astrology-sign"],
  [BodyRegion, "body-region"],
  [Chakra, "chakra"],
  [Color, "color"],
  [Element, "element"],
  [Gemstone, "gemstone"],
  [HandPhalanx, "hand-phalanx"],
  [HandRegion, "hand-region"],
  [HebrewLetter, "hebrew-letter"],
  [KabbalahWorld, "kabbalah-world"],
  [LenormandCard, "lenormand"],
  [Metal, "metal"],
  [Modality, "modality"],
  [NumberSubject, "number"],
  [PalmLine, "palm-line"],
  [Polarity, "polarity"],
  [Rune, "rune"],
  [Sefirah, "sephiroth"],
  [Sin, "sin"],
  [Solfeggio, "solfeggio"],
  [TarotCard, "tarot-card"],
  [Virtue, "virtue"],
  [Weekday, "weekday"],
]);
