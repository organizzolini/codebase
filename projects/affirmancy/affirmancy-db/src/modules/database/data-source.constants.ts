import "reflect-metadata";

import { createDataSource } from "@codebase/persistence";

import { Migration1796320189463 } from "../../../migrations/1796320189463-migration";
import { AstrologyAsteroid } from "../astrology/modules/celestial-body/modules/astrology-asteroid/astrology-asteroid.entities";
import { AstrologyNode } from "../astrology/modules/celestial-body/modules/astrology-node/astrology-node.entities";
import { AstrologyPlanet } from "../astrology/modules/celestial-body/modules/astrology-planet/astrology-planet.entities";
import { Weekday } from "../astrology/modules/celestial-body/modules/weekday/weekday.entities";
import { AspectClass } from "../astrology/modules/chart/modules/aspect-class/aspect-class.entities";
import { AstrologyAspect } from "../astrology/modules/chart/modules/astrology-aspect/astrology-aspect.entities";
import { AstrologyHouse } from "../astrology/modules/chart/modules/astrology-house/astrology-house.entities";
import { AstrologyDecan } from "../astrology/modules/zodiac/modules/astrology-decan/astrology-decan.entities";
import { AstrologySignDecan } from "../astrology/modules/zodiac/modules/astrology-sign-decan/astrology-sign-decan.entities";
import { AstrologySign } from "../astrology/modules/zodiac/modules/astrology-sign/astrology-sign.entities";
import { Modality } from "../astrology/modules/zodiac/modules/modality/modality.entities";
import { Polarity } from "../astrology/modules/zodiac/modules/polarity/polarity.entities";
import { BodyRegion } from "../body/body-region.entities";
import { Chakra } from "../body/modules/chakra/chakra.entities";
import { HandFinger } from "../body/modules/hand/modules/hand-finger/hand-finger.entities";
import { HandPhalanx } from "../body/modules/hand/modules/hand-phalanx/hand-phalanx.entities";
import { HandRegion } from "../body/modules/hand/modules/hand-region/hand-region.entities";
import { PalmLine } from "../body/modules/hand/modules/palm-line/palm-line.entities";
import { CardDeck } from "../card/modules/card-deck/card-deck.entities";
import { CardRank } from "../card/modules/card-rank/card-rank.entities";
import { CardSuit } from "../card/modules/card-suit/card-suit.entities";
import { LenormandCard } from "../card/modules/lenormand-card/lenormand-card.entities";
import { PlayingCardSuit } from "../card/modules/playing-card-suit/playing-card-suit.entities";
import { TarotCard } from "../card/modules/tarot-card/tarot-card.entities";
import { AngelicChoirSphere } from "../christianity/modules/angelic-choir-sphere/angelic-choir-sphere.entities";
import { AngelicChoir } from "../christianity/modules/angelic-choir/angelic-choir.entities";
import { Sin } from "../christianity/modules/sin/sin.entities";
import { Virtue } from "../christianity/modules/virtue/virtue.entities";
import { Direction } from "../element/modules/cycle/modules/direction/direction.entities";
import { Season } from "../element/modules/cycle/modules/season/season.entities";
import { TimeOfDay } from "../element/modules/cycle/modules/time-of-day/time-of-day.entities";
import { ElementComposition } from "../element/modules/elemental/modules/element-composition/element-composition.entities";
import { ElementOperator } from "../element/modules/elemental/modules/element-operator/element-operator.entities";
import { Element } from "../element/modules/elemental/modules/element/element.entities";
import { Color } from "../element/modules/material/modules/color/color.entities";
import { Gemstone } from "../element/modules/material/modules/gemstone/gemstone.entities";
import { Metal } from "../element/modules/material/modules/metal/metal.entities";
import { NumberSubject } from "../element/modules/number-subject/number-subject.entities";
import { HebrewLetterClass } from "../kabbalah/modules/hebrew-letter-class/hebrew-letter-class.entities";
import { HebrewLetter } from "../kabbalah/modules/hebrew-letter/hebrew-letter.entities";
import { KabbalahWorld } from "../kabbalah/modules/kabbalah-world/kabbalah-world.entities";
import { Sefirah } from "../kabbalah/modules/sefirah/sefirah.entities";
import { GuidonianHandPositionSyllable } from "../music/modules/guidonian-hand-position-syllable/guidonian-hand-position-syllable.entities";
import { GuidonianHandPosition } from "../music/modules/guidonian-hand-position/guidonian-hand-position.entities";
import { Hexachord } from "../music/modules/hexachord/hexachord.entities";
import { Pitch } from "../music/modules/pitch/pitch.entities";
import { Solfeggio } from "../music/modules/solfeggio/solfeggio.entities";
import { RuneAett } from "../rune/modules/rune-aett/rune-aett.entities";
import { Rune } from "../rune/modules/rune/rune.entities";

import { DATABASE_PROJECT } from "./database.constants";
import { GrammaticalDeixisExample } from "./modules/grammar/modules/clausal-axes/modules/grammatical-deixis/grammatical-deixis-example.entities";
import { GrammaticalDeixis } from "./modules/grammar/modules/clausal-axes/modules/grammatical-deixis/grammatical-deixis.entities";
import { GrammaticalNumberExample } from "./modules/grammar/modules/clausal-axes/modules/grammatical-number/grammatical-number-example.entities";
import { GrammaticalNumber } from "./modules/grammar/modules/clausal-axes/modules/grammatical-number/grammatical-number.entities";
import { GrammaticalPersonExample } from "./modules/grammar/modules/clausal-axes/modules/grammatical-person/grammatical-person-example.entities";
import { GrammaticalPerson } from "./modules/grammar/modules/clausal-axes/modules/grammatical-person/grammatical-person.entities";
import { GrammaticalPolarityExample } from "./modules/grammar/modules/clausal-axes/modules/grammatical-polarity/grammatical-polarity-example.entities";
import { GrammaticalPolarity } from "./modules/grammar/modules/clausal-axes/modules/grammatical-polarity/grammatical-polarity.entities";
import { Affirmation } from "./modules/grammar/modules/generation/modules/affirmation/affirmation.entities";
import { GrammarExample } from "./modules/grammar/modules/grammar/grammar-example.entities";
import { Grammar } from "./modules/grammar/modules/grammar/grammar.entities";
import { GrammaticalAspectExample } from "./modules/grammar/modules/verbal-axes/modules/grammatical-aspect/grammatical-aspect-example.entities";
import { GrammaticalAspect } from "./modules/grammar/modules/verbal-axes/modules/grammatical-aspect/grammatical-aspect.entities";
import { GrammaticalFormExample } from "./modules/grammar/modules/verbal-axes/modules/grammatical-form/grammatical-form-example.entities";
import { GrammaticalForm } from "./modules/grammar/modules/verbal-axes/modules/grammatical-form/grammatical-form.entities";
import { GrammaticalMoodExample } from "./modules/grammar/modules/verbal-axes/modules/grammatical-mood/grammatical-mood-example.entities";
import { GrammaticalMood } from "./modules/grammar/modules/verbal-axes/modules/grammatical-mood/grammatical-mood.entities";
import { GrammaticalTenseExample } from "./modules/grammar/modules/verbal-axes/modules/grammatical-tense/grammatical-tense-example.entities";
import { GrammaticalTense } from "./modules/grammar/modules/verbal-axes/modules/grammatical-tense/grammatical-tense.entities";
import { GrammaticalVoiceExample } from "./modules/grammar/modules/verbal-axes/modules/grammatical-voice/grammatical-voice-example.entities";
import { GrammaticalVoice } from "./modules/grammar/modules/verbal-axes/modules/grammatical-voice/grammatical-voice.entities";

// 🔐 Private Constants

// 🔑 Public Constants

export const DATABASE_ENTITIES = [
  GrammaticalAspect,
  GrammaticalAspectExample,
  GrammaticalDeixis,
  GrammaticalDeixisExample,
  GrammaticalForm,
  GrammaticalFormExample,
  GrammaticalMood,
  GrammaticalMoodExample,
  GrammaticalNumber,
  GrammaticalNumberExample,
  GrammaticalPerson,
  GrammaticalPersonExample,
  GrammaticalPolarity,
  GrammaticalPolarityExample,
  GrammaticalTense,
  GrammaticalTenseExample,
  GrammaticalVoice,
  GrammaticalVoiceExample,
  Grammar,
  GrammarExample,
  AspectClass,
  Season,
  TimeOfDay,
  Direction,
  ElementOperator,
  KabbalahWorld,
  Color,
  Metal,
  NumberSubject,
  Gemstone,
  Element,
  ElementComposition,
  AstrologyPlanet,
  AstrologyNode,
  AstrologyAsteroid,
  AstrologyHouse,
  AstrologyAspect,
  Modality,
  Polarity,
  AstrologySign,
  Weekday,
  Solfeggio,
  Chakra,
  Sefirah,
  HebrewLetterClass,
  HebrewLetter,
  RuneAett,
  Rune,
  CardDeck,
  CardSuit,
  PlayingCardSuit,
  CardRank,
  AstrologyDecan,
  AstrologySignDecan,
  TarotCard,
  LenormandCard,
  BodyRegion,
  HandFinger,
  HandRegion,
  HandPhalanx,
  PalmLine,
  Pitch,
  Hexachord,
  GuidonianHandPosition,
  GuidonianHandPositionSyllable,
  Virtue,
  Sin,
  AngelicChoirSphere,
  AngelicChoir,
  Affirmation,
] as const;

/** Every migration, for the test harness; the runtime runs none. */
export const AFFIRMANCY_DATABASE_MIGRATIONS = [Migration1796320189463] as const;

export const databaseDataSource = createDataSource({
  entities: [...DATABASE_ENTITIES],
  migrations: ["migrations/*.ts"],
  project: DATABASE_PROJECT,
});
