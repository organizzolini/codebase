import { AstrologyAspect } from "../astrology/modules/astrology-aspect/astrology-aspect.entities";
import { AstrologyAsteroid } from "../astrology/modules/astrology-asteroid/astrology-asteroid.entities";
import { AstrologyHouse } from "../astrology/modules/astrology-house/astrology-house.entities";
import { AstrologyNode } from "../astrology/modules/astrology-node/astrology-node.entities";
import { AstrologyPlanet } from "../astrology/modules/astrology-planet/astrology-planet.entities";
import { Weekday } from "../astrology/modules/astrology-planet/modules/weekday/weekday.entities";
import { AstrologySign } from "../astrology/modules/astrology-sign/astrology-sign.entities";
import { AstrologySignDecan } from "../astrology/modules/astrology-sign/modules/astrology-sign-decan/astrology-sign-decan.entities";
import { AstrologyDecan } from "../astrology/modules/astrology-sign/modules/astrology-sign-decan/modules/astrology-decan/astrology-decan.entities";
import { Modality } from "../astrology/modules/astrology-sign/modules/modality/modality.entities";
import { Polarity } from "../astrology/modules/astrology-sign/modules/polarity/polarity.entities";
import { BodyRegion } from "../body/body-region.entities";
import { Chakra } from "../body/modules/chakra/chakra.entities";
import { HandPhalanx } from "../body/modules/hand/modules/hand-phalanx/hand-phalanx.entities";
import { HandRegion } from "../body/modules/hand/modules/hand-region/hand-region.entities";
import { PalmLine } from "../body/modules/hand/modules/palm-line/palm-line.entities";
import { LenormandCard } from "../card/modules/lenormand-card/lenormand-card.entities";
import { TarotCard } from "../card/modules/tarot-card/tarot-card.entities";
import { AngelicChoir } from "../christianity/modules/angelic-choir/angelic-choir.entities";
import { Sin } from "../christianity/modules/sin/sin.entities";
import { Virtue } from "../christianity/modules/virtue/virtue.entities";
import { Color } from "../element/modules/color/color.entities";
import { Gemstone } from "../element/modules/color/modules/gemstone/gemstone.entities";
import { Element } from "../element/modules/element/element.entities";
import { Metal } from "../element/modules/metal/metal.entities";
import { NumberSubject } from "../element/modules/number-subject/number-subject.entities";
import { HebrewLetter } from "../kabbalah/modules/hebrew-letter/hebrew-letter.entities";
import { KabbalahWorld } from "../kabbalah/modules/kabbalah-world/kabbalah-world.entities";
import { Sefirah } from "../kabbalah/modules/sefirah/sefirah.entities";
import { GuidonianHandPosition } from "../music/modules/guidonian-hand-position/guidonian-hand-position.entities";
import { Hexachord } from "../music/modules/hexachord/hexachord.entities";
import { Pitch } from "../music/modules/pitch/pitch.entities";
import { Solfeggio } from "../music/modules/solfeggio/solfeggio.entities";
import { Rune } from "../rune/modules/rune/rune.entities";

// 🔐 Private Constants

// 🔑 Public Constants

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
