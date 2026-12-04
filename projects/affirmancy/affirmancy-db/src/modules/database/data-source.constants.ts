import "reflect-metadata";

import { createDataSource } from "@codebase/persistence";

import { Migration1796320189463 } from "../../../migrations/1796320189463-migration";
import { AstrologyAsteroid } from "../astrology/modules/celestial-body/modules/astrology-asteroid/astrology-asteroid.entity";
import { AstrologyNode } from "../astrology/modules/celestial-body/modules/astrology-node/astrology-node.entity";
import { AstrologyPlanet } from "../astrology/modules/celestial-body/modules/astrology-planet/astrology-planet.entity";
import { Weekday } from "../astrology/modules/celestial-body/modules/weekday/weekday.entity";
import { AspectClass } from "../astrology/modules/chart/modules/aspect-class/aspect-class.entity";
import { AstrologyAspect } from "../astrology/modules/chart/modules/astrology-aspect/astrology-aspect.entity";
import { AstrologyHouse } from "../astrology/modules/chart/modules/astrology-house/astrology-house.entity";
import { AstrologyDecan } from "../astrology/modules/zodiac/modules/astrology-decan/astrology-decan.entity";
import { AstrologySignDecan } from "../astrology/modules/zodiac/modules/astrology-sign-decan/astrology-sign-decan.entity";
import { AstrologySign } from "../astrology/modules/zodiac/modules/astrology-sign/astrology-sign.entity";
import { Modality } from "../astrology/modules/zodiac/modules/modality/modality.entity";
import { Polarity } from "../astrology/modules/zodiac/modules/polarity/polarity.entity";
import { BodyRegion } from "../body/body-region.entity";
import { Chakra } from "../body/modules/chakra/chakra.entity";
import { HandFinger } from "../body/modules/hand/modules/hand-finger/hand-finger.entity";
import { HandPhalanx } from "../body/modules/hand/modules/hand-phalanx/hand-phalanx.entity";
import { HandRegion } from "../body/modules/hand/modules/hand-region/hand-region.entity";
import { PalmLine } from "../body/modules/hand/modules/palm-line/palm-line.entity";
import { CardDeck } from "../card/modules/card-deck/card-deck.entity";
import { CardRank } from "../card/modules/card-rank/card-rank.entity";
import { CardSuit } from "../card/modules/card-suit/card-suit.entity";
import { LenormandCard } from "../card/modules/lenormand-card/lenormand-card.entity";
import { PlayingCardSuit } from "../card/modules/playing-card-suit/playing-card-suit.entity";
import { TarotCard } from "../card/modules/tarot-card/tarot-card.entity";
import { AngelicChoirSphere } from "../christianity/modules/angelic-choir-sphere/angelic-choir-sphere.entity";
import { AngelicChoir } from "../christianity/modules/angelic-choir/angelic-choir.entity";
import { Sin } from "../christianity/modules/sin/sin.entity";
import { Virtue } from "../christianity/modules/virtue/virtue.entity";
import { Direction } from "../element/modules/cycle/modules/direction/direction.entity";
import { Season } from "../element/modules/cycle/modules/season/season.entity";
import { TimeOfDay } from "../element/modules/cycle/modules/time-of-day/time-of-day.entity";
import { ElementComposition } from "../element/modules/elemental/modules/element-composition/element-composition.entity";
import { ElementOperator } from "../element/modules/elemental/modules/element-operator/element-operator.entity";
import { Element } from "../element/modules/elemental/modules/element/element.entity";
import { Color } from "../element/modules/material/modules/color/color.entity";
import { Gemstone } from "../element/modules/material/modules/gemstone/gemstone.entity";
import { Metal } from "../element/modules/material/modules/metal/metal.entity";
import { NumberSubject } from "../element/modules/number-subject/number-subject.entity";
import { GrammaticalDeixisExample } from "../grammar/modules/clausal-axes/modules/grammatical-deixis/grammatical-deixis-example.entity";
import { GrammaticalDeixis } from "../grammar/modules/clausal-axes/modules/grammatical-deixis/grammatical-deixis.entity";
import { GrammaticalNumberExample } from "../grammar/modules/clausal-axes/modules/grammatical-number/grammatical-number-example.entity";
import { GrammaticalNumber } from "../grammar/modules/clausal-axes/modules/grammatical-number/grammatical-number.entity";
import { GrammaticalPersonExample } from "../grammar/modules/clausal-axes/modules/grammatical-person/grammatical-person-example.entity";
import { GrammaticalPerson } from "../grammar/modules/clausal-axes/modules/grammatical-person/grammatical-person.entity";
import { GrammaticalPolarityExample } from "../grammar/modules/clausal-axes/modules/grammatical-polarity/grammatical-polarity-example.entity";
import { GrammaticalPolarity } from "../grammar/modules/clausal-axes/modules/grammatical-polarity/grammatical-polarity.entity";
import { Affirmation } from "../grammar/modules/generation/modules/affirmation/affirmation.entity";
import { GrammarExample } from "../grammar/modules/grammar/grammar-example.entity";
import { Grammar } from "../grammar/modules/grammar/grammar.entity";
import { GrammaticalAspectExample } from "../grammar/modules/verbal-axes/modules/grammatical-aspect/grammatical-aspect-example.entity";
import { GrammaticalAspect } from "../grammar/modules/verbal-axes/modules/grammatical-aspect/grammatical-aspect.entity";
import { GrammaticalFormExample } from "../grammar/modules/verbal-axes/modules/grammatical-form/grammatical-form-example.entity";
import { GrammaticalForm } from "../grammar/modules/verbal-axes/modules/grammatical-form/grammatical-form.entity";
import { GrammaticalMoodExample } from "../grammar/modules/verbal-axes/modules/grammatical-mood/grammatical-mood-example.entity";
import { GrammaticalMood } from "../grammar/modules/verbal-axes/modules/grammatical-mood/grammatical-mood.entity";
import { GrammaticalTenseExample } from "../grammar/modules/verbal-axes/modules/grammatical-tense/grammatical-tense-example.entity";
import { GrammaticalTense } from "../grammar/modules/verbal-axes/modules/grammatical-tense/grammatical-tense.entity";
import { GrammaticalVoiceExample } from "../grammar/modules/verbal-axes/modules/grammatical-voice/grammatical-voice-example.entity";
import { GrammaticalVoice } from "../grammar/modules/verbal-axes/modules/grammatical-voice/grammatical-voice.entity";
import { HebrewLetterClass } from "../kabbalah/modules/hebrew-letter-class/hebrew-letter-class.entity";
import { HebrewLetter } from "../kabbalah/modules/hebrew-letter/hebrew-letter.entity";
import { KabbalahWorld } from "../kabbalah/modules/kabbalah-world/kabbalah-world.entity";
import { Sefirah } from "../kabbalah/modules/sefirah/sefirah.entity";
import { GuidonianHandPositionSyllable } from "../music/modules/guidonian-hand-position-syllable/guidonian-hand-position-syllable.entity";
import { GuidonianHandPosition } from "../music/modules/guidonian-hand-position/guidonian-hand-position.entity";
import { Hexachord } from "../music/modules/hexachord/hexachord.entity";
import { Pitch } from "../music/modules/pitch/pitch.entity";
import { Solfeggio } from "../music/modules/solfeggio/solfeggio.entity";
import { RuneAett } from "../rune/modules/rune-aett/rune-aett.entity";
import { Rune } from "../rune/modules/rune/rune.entity";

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
export const AFFIRMANCY_DATABASE_MIGRATIONS = [Migration1796320189463] as const;

export const databaseDataSource = createDataSource({
  entities: [...DATABASE_ENTITIES],
  migrations: ["migrations/*.ts"],
  project: DATABASE_PROJECT,
});
