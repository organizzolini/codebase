import { AstrologyAspect } from "../astrology/astrology-aspect.entity";
import { AstrologyAsteroid } from "../astrology/astrology-asteroid.entity";
import { AstrologyHouse } from "../astrology/astrology-house.entity";
import { AstrologyNode } from "../astrology/astrology-node.entity";
import { AstrologyPlanet } from "../astrology/astrology-planet.entity";
import { AstrologySign } from "../astrology/astrology-sign.entity";
import { Modality } from "../astrology/modality.entity";
import { Polarity } from "../astrology/polarity.entity";
import { Weekday } from "../astrology/weekday.entity";
import { BodyRegion } from "../body/body-region.entity";
import { LenormandCard } from "../card/lenormand-card.entity";
import { TarotCard } from "../card/tarot-card.entity";
import { AngelicChoir } from "../christianity/angelic-choir.entity";
import { Sin } from "../christianity/sin.entity";
import { Virtue } from "../christianity/virtue.entity";
import { Color } from "../element/color.entity";
import { Element } from "../element/element.entity";
import { Gemstone } from "../element/gemstone.entity";
import { KabbalahWorld } from "../element/kabbalah-world.entity";
import { Metal } from "../element/metal.entity";
import { NumberSubject } from "../element/number-subject.entity";
import { HandPhalanx } from "../hand/hand-phalanx.entity";
import { HandRegion } from "../hand/hand-region.entity";
import { PalmLine } from "../hand/palm-line.entity";
import { Chakra } from "../kabbalah/chakra.entity";
import { HebrewLetter } from "../kabbalah/hebrew-letter.entity";
import { Rune } from "../kabbalah/rune.entity";
import { Sefirah } from "../kabbalah/sefirah.entity";
import { Solfeggio } from "../kabbalah/solfeggio.entity";

import type { SubjectDetail } from "./subject-detail.entity";
import type { SubjectCategorySeed } from "./subject.types";

// ♟️ Constants

/**
 * Every subject category: the 22 of the Python `subjects.py`, then the 7 new
 * ones. (The specification counts 21 and 28; the Python source holds 22.)
 */
export const SUBJECT_CATEGORY_SEEDS: readonly SubjectCategorySeed[] = [
  { name: "Tarot Card", slug: "tarot-card" },
  { name: "Lenormand", slug: "lenormand" },
  { name: "Astrology Sign", slug: "astrology-sign" },
  { name: "Astrology Planet", slug: "astrology-planet" },
  { name: "Astrology Node", slug: "astrology-node" },
  { name: "Astrology Asteroid", slug: "astrology-asteroid" },
  { name: "Astrology Aspect", slug: "astrology-aspect" },
  { name: "Astrology House", slug: "astrology-house" },
  { name: "Modality", slug: "modality" },
  { name: "Polarity", slug: "polarity" },
  { name: "Chakra", slug: "chakra" },
  { name: "Rune", slug: "rune" },
  { name: "Sephiroth", slug: "sephiroth" },
  { name: "Hebrew Letter", slug: "hebrew-letter" },
  { name: "Kabbalah World", slug: "kabbalah-world" },
  { name: "Solfeggio", slug: "solfeggio" },
  { name: "Weekday", slug: "weekday" },
  { name: "Element", slug: "element" },
  { name: "Color", slug: "color" },
  { name: "Gemstone", slug: "gemstone" },
  { name: "Metal", slug: "metal" },
  { name: "Number", slug: "number" },
  { name: "Body Region", slug: "body-region" },
  { name: "Hand Region", slug: "hand-region" },
  { name: "Hand Phalanx", slug: "hand-phalanx" },
  { name: "Palm Line", slug: "palm-line" },
  { name: "Sin", slug: "sin" },
  { name: "Virtue", slug: "virtue" },
  { name: "Angelic Choir", slug: "angelic-choir" },
];

/**
 * The category each typed table holds the subjects of. `seedDetail` checks a
 * subject against it, so a row is never filed in the wrong category's table.
 */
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
