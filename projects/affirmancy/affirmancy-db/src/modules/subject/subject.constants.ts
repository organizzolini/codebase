import { AstrologyAspect } from "../astrology/modules/astrology-aspect/astrology-aspect.entity";
import { AstrologyAsteroid } from "../astrology/modules/astrology-asteroid/astrology-asteroid.entity";
import { AstrologyDecan } from "../astrology/modules/astrology-decan/astrology-decan.entity";
import { AstrologyHouse } from "../astrology/modules/astrology-house/astrology-house.entity";
import { AstrologyNode } from "../astrology/modules/astrology-node/astrology-node.entity";
import { AstrologyPlanet } from "../astrology/modules/astrology-planet/astrology-planet.entity";
import { AstrologySignDecan } from "../astrology/modules/astrology-sign-decan/astrology-sign-decan.entity";
import { AstrologySign } from "../astrology/modules/astrology-sign/astrology-sign.entity";
import { Modality } from "../astrology/modules/modality/modality.entity";
import { Polarity } from "../astrology/modules/polarity/polarity.entity";
import { Weekday } from "../astrology/modules/weekday/weekday.entity";
import { BodyRegion } from "../body/body-region.entity";
import { HandPhalanx } from "../body/modules/hand/modules/hand-phalanx/hand-phalanx.entity";
import { HandRegion } from "../body/modules/hand/modules/hand-region/hand-region.entity";
import { PalmLine } from "../body/modules/hand/modules/palm-line/palm-line.entity";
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
import { Chakra } from "../kabbalah/modules/chakra/chakra.entity";
import { HebrewLetter } from "../kabbalah/modules/hebrew-letter/hebrew-letter.entity";
import { Rune } from "../kabbalah/modules/rune/rune.entity";
import { Sefirah } from "../kabbalah/modules/sefirah/sefirah.entity";
import { Solfeggio } from "../kabbalah/modules/solfeggio/solfeggio.entity";
import { GuidonianHandPosition } from "../music/modules/guidonian-hand-position/guidonian-hand-position.entity";
import { Hexachord } from "../music/modules/hexachord/hexachord.entity";
import { Pitch } from "../music/modules/pitch/pitch.entity";

// ♟️ Constants

/** Every kind of subject: one concrete entity, so one table, each. */
export const SUBJECT_ENTITIES = [
  AngelicChoir,
  AstrologyAspect,
  AstrologyAsteroid,
  AstrologyHouse,
  AstrologyNode,
  AstrologyPlanet,
  AstrologySign,
  BodyRegion,
  Chakra,
  Color,
  AstrologyDecan,
  Element,
  Gemstone,
  GuidonianHandPosition,
  HandPhalanx,
  HandRegion,
  HebrewLetter,
  Hexachord,
  KabbalahWorld,
  LenormandCard,
  Metal,
  Modality,
  NumberSubject,
  PalmLine,
  Pitch,
  Polarity,
  Rune,
  Sefirah,
  AstrologySignDecan,
  Sin,
  Solfeggio,
  TarotCard,
  Virtue,
  Weekday,
] as const;

/** The type of each kind of subject, as an affirmation stores it. */
export const SUBJECT_TYPES = SUBJECT_ENTITIES.map(
  ({ subjectType }) => subjectType,
);
