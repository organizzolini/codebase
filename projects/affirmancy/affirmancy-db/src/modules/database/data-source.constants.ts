import "reflect-metadata";

import { createDataSource } from "@codebase/persistence";

import { Migration1796320189463 } from "../../../migrations/1796320189463-migration";
import { Migration1798863600000 } from "../../../migrations/1798863600000-migration";
import { Affirmation } from "../grammar/modules/generation/modules/affirmation/affirmation.entities";
import { GrammarExample } from "../grammar/modules/grammar/grammar-example.entities";
import { Grammar } from "../grammar/modules/grammar/grammar.entities";
import { GrammaticalAspectExample } from "../grammar/modules/grammatical-axis/modules/grammatical-aspect/grammatical-aspect-example.entities";
import { GrammaticalAspect } from "../grammar/modules/grammatical-axis/modules/grammatical-aspect/grammatical-aspect.entities";
import { GrammaticalDeixisExample } from "../grammar/modules/grammatical-axis/modules/grammatical-deixis/grammatical-deixis-example.entities";
import { GrammaticalDeixis } from "../grammar/modules/grammatical-axis/modules/grammatical-deixis/grammatical-deixis.entities";
import { GrammaticalFormExample } from "../grammar/modules/grammatical-axis/modules/grammatical-form/grammatical-form-example.entities";
import { GrammaticalForm } from "../grammar/modules/grammatical-axis/modules/grammatical-form/grammatical-form.entities";
import { GrammaticalMoodExample } from "../grammar/modules/grammatical-axis/modules/grammatical-form/modules/grammatical-mood/grammatical-mood-example.entities";
import { GrammaticalMood } from "../grammar/modules/grammatical-axis/modules/grammatical-form/modules/grammatical-mood/grammatical-mood.entities";
import { GrammaticalNumberExample } from "../grammar/modules/grammatical-axis/modules/grammatical-number/grammatical-number-example.entities";
import { GrammaticalNumber } from "../grammar/modules/grammatical-axis/modules/grammatical-number/grammatical-number.entities";
import { GrammaticalPersonExample } from "../grammar/modules/grammatical-axis/modules/grammatical-person/grammatical-person-example.entities";
import { GrammaticalPerson } from "../grammar/modules/grammatical-axis/modules/grammatical-person/grammatical-person.entities";
import { GrammaticalPolarityExample } from "../grammar/modules/grammatical-axis/modules/grammatical-polarity/grammatical-polarity-example.entities";
import { GrammaticalPolarity } from "../grammar/modules/grammatical-axis/modules/grammatical-polarity/grammatical-polarity.entities";
import { GrammaticalTenseExample } from "../grammar/modules/grammatical-axis/modules/grammatical-tense/grammatical-tense-example.entities";
import { GrammaticalTense } from "../grammar/modules/grammatical-axis/modules/grammatical-tense/grammatical-tense.entities";
import { GrammaticalVoiceExample } from "../grammar/modules/grammatical-axis/modules/grammatical-voice/grammatical-voice-example.entities";
import { GrammaticalVoice } from "../grammar/modules/grammatical-axis/modules/grammatical-voice/grammatical-voice.entities";
import { AstrologyAspect } from "../subject/modules/subject/modules/astrology/modules/astrology-aspect/astrology-aspect.entities";
import { AspectClass } from "../subject/modules/subject/modules/astrology/modules/astrology-aspect/modules/aspect-class/aspect-class.entities";
import { AstrologyAsteroid } from "../subject/modules/subject/modules/astrology/modules/astrology-asteroid/astrology-asteroid.entities";
import { AstrologyHouse } from "../subject/modules/subject/modules/astrology/modules/astrology-house/astrology-house.entities";
import { AstrologyNode } from "../subject/modules/subject/modules/astrology/modules/astrology-node/astrology-node.entities";
import { AstrologyPlanet } from "../subject/modules/subject/modules/astrology/modules/astrology-planet/astrology-planet.entities";
import { Weekday } from "../subject/modules/subject/modules/astrology/modules/astrology-planet/modules/weekday/weekday.entities";
import { AstrologySign } from "../subject/modules/subject/modules/astrology/modules/astrology-sign/astrology-sign.entities";
import { AstrologyDecan } from "../subject/modules/subject/modules/astrology/modules/astrology-sign/modules/astrology-sign-decan/astrology-decan.entities";
import { AstrologySignDecan } from "../subject/modules/subject/modules/astrology/modules/astrology-sign/modules/astrology-sign-decan/astrology-sign-decan.entities";
import { Modality } from "../subject/modules/subject/modules/astrology/modules/astrology-sign/modules/modality/modality.entities";
import { Polarity } from "../subject/modules/subject/modules/astrology/modules/astrology-sign/modules/polarity/polarity.entities";
import { BodyRegion } from "../subject/modules/subject/modules/body/body-region.entities";
import { Chakra } from "../subject/modules/subject/modules/body/modules/chakra/chakra.entities";
import { HandFinger } from "../subject/modules/subject/modules/body/modules/hand/modules/hand-finger/hand-finger.entities";
import { HandPhalanx } from "../subject/modules/subject/modules/body/modules/hand/modules/hand-phalanx/hand-phalanx.entities";
import { HandRegion } from "../subject/modules/subject/modules/body/modules/hand/modules/hand-region/hand-region.entities";
import { PalmLine } from "../subject/modules/subject/modules/body/modules/hand/modules/palm-line/palm-line.entities";
import { CardDeck } from "../subject/modules/subject/modules/card/modules/card-deck/card-deck.entities";
import { CardRank } from "../subject/modules/subject/modules/card/modules/card-rank/card-rank.entities";
import { CardSuit } from "../subject/modules/subject/modules/card/modules/card-suit/card-suit.entities";
import { LenormandCard } from "../subject/modules/subject/modules/card/modules/lenormand-card/lenormand-card.entities";
import { PlayingCardSuit } from "../subject/modules/subject/modules/card/modules/playing-card-suit/playing-card-suit.entities";
import { TarotCard } from "../subject/modules/subject/modules/card/modules/tarot-card/tarot-card.entities";
import { AngelicChoirSphere } from "../subject/modules/subject/modules/christianity/modules/angelic-choir-sphere/angelic-choir-sphere.entities";
import { AngelicChoir } from "../subject/modules/subject/modules/christianity/modules/angelic-choir/angelic-choir.entities";
import { Sin } from "../subject/modules/subject/modules/christianity/modules/sin/sin.entities";
import { Virtue } from "../subject/modules/subject/modules/christianity/modules/virtue/virtue.entities";
import { Color } from "../subject/modules/subject/modules/element/modules/color/color.entities";
import { Gemstone } from "../subject/modules/subject/modules/element/modules/color/modules/gemstone/gemstone.entities";
import { Direction } from "../subject/modules/subject/modules/element/modules/direction/direction.entities";
import { Element } from "../subject/modules/subject/modules/element/modules/element/element.entities";
import { ElementComposition } from "../subject/modules/subject/modules/element/modules/element/modules/element-composition/element-composition.entities";
import { ElementOperator } from "../subject/modules/subject/modules/element/modules/element/modules/element-operator/element-operator.entities";
import { Metal } from "../subject/modules/subject/modules/element/modules/metal/metal.entities";
import { NumberSubject } from "../subject/modules/subject/modules/element/modules/number-subject/number-subject.entities";
import { Season } from "../subject/modules/subject/modules/element/modules/season/season.entities";
import { TimeOfDay } from "../subject/modules/subject/modules/element/modules/time-of-day/time-of-day.entities";
import { HebrewLetterClass } from "../subject/modules/subject/modules/kabbalah/modules/hebrew-letter-class/hebrew-letter-class.entities";
import { HebrewLetter } from "../subject/modules/subject/modules/kabbalah/modules/hebrew-letter/hebrew-letter.entities";
import { KabbalahWorld } from "../subject/modules/subject/modules/kabbalah/modules/kabbalah-world/kabbalah-world.entities";
import { Sefirah } from "../subject/modules/subject/modules/kabbalah/modules/sefirah/sefirah.entities";
import { GuidonianHandPositionSyllable } from "../subject/modules/subject/modules/music/modules/guidonian-hand-position-syllable/guidonian-hand-position-syllable.entities";
import { GuidonianHandPosition } from "../subject/modules/subject/modules/music/modules/guidonian-hand-position/guidonian-hand-position.entities";
import { Hexachord } from "../subject/modules/subject/modules/music/modules/hexachord/hexachord.entities";
import { Pitch } from "../subject/modules/subject/modules/music/modules/pitch/pitch.entities";
import { Solfeggio } from "../subject/modules/subject/modules/music/modules/solfeggio/solfeggio.entities";
import { RuneAett } from "../subject/modules/subject/modules/rune/modules/rune-aett/rune-aett.entities";
import { Rune } from "../subject/modules/subject/modules/rune/modules/rune/rune.entities";

import { DATABASE_PROJECT } from "./database.constants";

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
export const AFFIRMANCY_DATABASE_MIGRATIONS = [
  Migration1796320189463,
  Migration1798863600000,
] as const;

export const databaseDataSource = createDataSource({
  entities: [...DATABASE_ENTITIES],
  migrations: ["migrations/*.ts"],
  project: DATABASE_PROJECT,
});
