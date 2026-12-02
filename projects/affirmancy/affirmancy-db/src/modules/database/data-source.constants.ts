import "reflect-metadata";

import { createDataSource } from "@codebase/persistence";

import { Migration1796187042525 } from "../../../migrations/1796187042525-migration";
import { Migration1796187965183 } from "../../../migrations/1796187965183-migration";
import { Migration1796188608617 } from "../../../migrations/1796188608617-migration";
import { Migration1796189319779 } from "../../../migrations/1796189319779-migration";
import { Migration1796189949773 } from "../../../migrations/1796189949773-migration";
import { Migration1796190916445 } from "../../../migrations/1796190916445-migration";
import { Migration1796191752973 } from "../../../migrations/1796191752973-migration";
import { Migration1796193216719 } from "../../../migrations/1796193216719-migration";
import { Migration1796203118967 } from "../../../migrations/1796203118967-migration";
import { AspectClass } from "../astrology/modules/aspect-class/aspect-class.entity";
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
import { CardDeck } from "../card/modules/card-deck/card-deck.entity";
import { CardRank } from "../card/modules/card-rank/card-rank.entity";
import { CardSuit } from "../card/modules/card-suit/card-suit.entity";
import { Decan } from "../card/modules/decan/decan.entity";
import { LenormandCard } from "../card/modules/lenormand-card/lenormand-card.entity";
import { PlayingCardSuit } from "../card/modules/playing-card-suit/playing-card-suit.entity";
import { TarotCard } from "../card/modules/tarot-card/tarot-card.entity";
import { AngelicChoir } from "../christianity/modules/angelic-choir/angelic-choir.entity";
import { ChoirSphere } from "../christianity/modules/choir-sphere/choir-sphere.entity";
import { Sin } from "../christianity/modules/sin/sin.entity";
import { Virtue } from "../christianity/modules/virtue/virtue.entity";
import { Color } from "../element/modules/color/color.entity";
import { Direction } from "../element/modules/direction/direction.entity";
import { ElementComposition } from "../element/modules/element-composition/element-composition.entity";
import { ElementOperator } from "../element/modules/element-operator/element-operator.entity";
import { Element } from "../element/modules/element/element.entity";
import { Gemstone } from "../element/modules/gemstone/gemstone.entity";
import { KabbalahWorld } from "../element/modules/kabbalah-world/kabbalah-world.entity";
import { Metal } from "../element/modules/metal/metal.entity";
import { NumberSubject } from "../element/modules/number-subject/number-subject.entity";
import { Season } from "../element/modules/season/season.entity";
import { TimeOfDay } from "../element/modules/time-of-day/time-of-day.entity";
import { AffirmationValidation } from "../generation/modules/affirmation-validation/affirmation-validation.entity";
import { Affirmation } from "../generation/modules/affirmation/affirmation.entity";
import { GenerationRun } from "../generation/modules/generation-run/generation-run.entity";
import { LanguageModelCall } from "../generation/modules/language-model-call/language-model-call.entity";
import { Model } from "../generation/modules/model/model.entity";
import { RunDocument } from "../generation/modules/run-document/run-document.entity";
import { RunSource } from "../generation/modules/run-source/run-source.entity";
import { GrammaticalAspectExample } from "../grammar/modules/grammatical-aspect/grammatical-aspect-example.entity";
import { GrammaticalAspect } from "../grammar/modules/grammatical-aspect/grammatical-aspect.entity";
import { GrammaticalCombinationExample } from "../grammar/modules/grammatical-combination/grammatical-combination-example.entity";
import { GrammaticalCombination } from "../grammar/modules/grammatical-combination/grammatical-combination.entity";
import { GrammaticalDeixisExample } from "../grammar/modules/grammatical-deixis/grammatical-deixis-example.entity";
import { GrammaticalDeixis } from "../grammar/modules/grammatical-deixis/grammatical-deixis.entity";
import { GrammaticalFormExample } from "../grammar/modules/grammatical-form/grammatical-form-example.entity";
import { GrammaticalForm } from "../grammar/modules/grammatical-form/grammatical-form.entity";
import { GrammaticalMoodExample } from "../grammar/modules/grammatical-mood/grammatical-mood-example.entity";
import { GrammaticalMood } from "../grammar/modules/grammatical-mood/grammatical-mood.entity";
import { GrammaticalNumberExample } from "../grammar/modules/grammatical-number/grammatical-number-example.entity";
import { GrammaticalNumber } from "../grammar/modules/grammatical-number/grammatical-number.entity";
import { GrammaticalPersonExample } from "../grammar/modules/grammatical-person/grammatical-person-example.entity";
import { GrammaticalPerson } from "../grammar/modules/grammatical-person/grammatical-person.entity";
import { GrammaticalPolarityExample } from "../grammar/modules/grammatical-polarity/grammatical-polarity-example.entity";
import { GrammaticalPolarity } from "../grammar/modules/grammatical-polarity/grammatical-polarity.entity";
import { GrammaticalTenseExample } from "../grammar/modules/grammatical-tense/grammatical-tense-example.entity";
import { GrammaticalTense } from "../grammar/modules/grammatical-tense/grammatical-tense.entity";
import { GrammaticalVoiceExample } from "../grammar/modules/grammatical-voice/grammatical-voice-example.entity";
import { GrammaticalVoice } from "../grammar/modules/grammatical-voice/grammatical-voice.entity";
import { HandFinger } from "../hand/modules/hand-finger/hand-finger.entity";
import { HandPhalanx } from "../hand/modules/hand-phalanx/hand-phalanx.entity";
import { HandRegion } from "../hand/modules/hand-region/hand-region.entity";
import { PalmLine } from "../hand/modules/palm-line/palm-line.entity";
import { Chakra } from "../kabbalah/modules/chakra/chakra.entity";
import { HebrewLetterClass } from "../kabbalah/modules/hebrew-letter-class/hebrew-letter-class.entity";
import { HebrewLetter } from "../kabbalah/modules/hebrew-letter/hebrew-letter.entity";
import { RuneAett } from "../kabbalah/modules/rune-aett/rune-aett.entity";
import { Rune } from "../kabbalah/modules/rune/rune.entity";
import { Sefirah } from "../kabbalah/modules/sefirah/sefirah.entity";
import { Solfeggio } from "../kabbalah/modules/solfeggio/solfeggio.entity";
import { SubjectCategory } from "../subject/modules/subject-category/subject-category.entity";
import { Subject } from "../subject/modules/subject/subject.entity";

import { DATABASE_PROJECT } from "./database.constants";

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
  GrammaticalCombination,
  GrammaticalCombinationExample,
  SubjectCategory,
  Subject,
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
  Decan,
  TarotCard,
  LenormandCard,
  BodyRegion,
  HandFinger,
  HandRegion,
  HandPhalanx,
  PalmLine,
  Virtue,
  Sin,
  ChoirSphere,
  AngelicChoir,
  Model,
  GenerationRun,
  RunSource,
  RunDocument,
  LanguageModelCall,
  Affirmation,
  AffirmationValidation,
] as const;

/** Every migration, for the test harness; the runtime runs none. */
export const AFFIRMANCY_DATABASE_MIGRATIONS = [
  Migration1796187042525,
  Migration1796187965183,
  Migration1796188608617,
  Migration1796189319779,
  Migration1796189949773,
  Migration1796190916445,
  Migration1796191752973,
  Migration1796193216719,
  Migration1796203118967,
] as const;

export const databaseDataSource = createDataSource({
  entities: [...DATABASE_ENTITIES],
  migrations: ["migrations/*.ts"],
  project: DATABASE_PROJECT,
});
