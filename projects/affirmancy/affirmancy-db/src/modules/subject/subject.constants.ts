import { AstrologyAspect } from "./modules/subject/modules/astrology/modules/astrology-aspect/astrology-aspect.entities";
import { AstrologyAsteroid } from "./modules/subject/modules/astrology/modules/astrology-asteroid/astrology-asteroid.entities";
import { AstrologyHouse } from "./modules/subject/modules/astrology/modules/astrology-house/astrology-house.entities";
import { AstrologyNode } from "./modules/subject/modules/astrology/modules/astrology-node/astrology-node.entities";
import { AstrologyPlanet } from "./modules/subject/modules/astrology/modules/astrology-planet/astrology-planet.entities";
import { Weekday } from "./modules/subject/modules/astrology/modules/astrology-planet/modules/weekday/weekday.entities";
import { AstrologySign } from "./modules/subject/modules/astrology/modules/astrology-sign/astrology-sign.entities";
import { AstrologyDecan } from "./modules/subject/modules/astrology/modules/astrology-sign/modules/astrology-sign-decan/astrology-decan.entities";
import { AstrologySignDecan } from "./modules/subject/modules/astrology/modules/astrology-sign/modules/astrology-sign-decan/astrology-sign-decan.entities";
import { Modality } from "./modules/subject/modules/astrology/modules/astrology-sign/modules/modality/modality.entities";
import { Polarity } from "./modules/subject/modules/astrology/modules/astrology-sign/modules/polarity/polarity.entities";
import { BodyRegion } from "./modules/subject/modules/body/body-region.entities";
import { Chakra } from "./modules/subject/modules/body/modules/chakra/chakra.entities";
import { HandPhalanx } from "./modules/subject/modules/body/modules/hand/modules/hand-phalanx/hand-phalanx.entities";
import { HandRegion } from "./modules/subject/modules/body/modules/hand/modules/hand-region/hand-region.entities";
import { PalmLine } from "./modules/subject/modules/body/modules/hand/modules/palm-line/palm-line.entities";
import { LenormandCard } from "./modules/subject/modules/card/modules/lenormand-card/lenormand-card.entities";
import { TarotCard } from "./modules/subject/modules/card/modules/tarot-card/tarot-card.entities";
import { AngelicChoir } from "./modules/subject/modules/christianity/modules/angelic-choir/angelic-choir.entities";
import { Sin } from "./modules/subject/modules/christianity/modules/sin/sin.entities";
import { Virtue } from "./modules/subject/modules/christianity/modules/virtue/virtue.entities";
import { Color } from "./modules/subject/modules/element/modules/color/color.entities";
import { Gemstone } from "./modules/subject/modules/element/modules/color/modules/gemstone/gemstone.entities";
import { Element } from "./modules/subject/modules/element/modules/element/element.entities";
import { Metal } from "./modules/subject/modules/element/modules/metal/metal.entities";
import { NumberSubject } from "./modules/subject/modules/element/modules/number-subject/number-subject.entities";
import { HebrewLetter } from "./modules/subject/modules/kabbalah/modules/hebrew-letter/hebrew-letter.entities";
import { KabbalahWorld } from "./modules/subject/modules/kabbalah/modules/kabbalah-world/kabbalah-world.entities";
import { Sefirah } from "./modules/subject/modules/kabbalah/modules/sefirah/sefirah.entities";
import { GuidonianHandPosition } from "./modules/subject/modules/music/modules/guidonian-hand-position/guidonian-hand-position.entities";
import { Hexachord } from "./modules/subject/modules/music/modules/hexachord/hexachord.entities";
import { Pitch } from "./modules/subject/modules/music/modules/pitch/pitch.entities";
import { Solfeggio } from "./modules/subject/modules/music/modules/solfeggio/solfeggio.entities";
import { Rune } from "./modules/subject/modules/rune/modules/rune/rune.entities";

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
