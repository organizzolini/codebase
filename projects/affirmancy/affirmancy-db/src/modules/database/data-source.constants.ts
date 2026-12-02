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
import { AspectClass } from "../astrology/aspect-class.entity";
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
import { CardDeck } from "../card/card-deck.entity";
import { CardRank } from "../card/card-rank.entity";
import { CardSuit } from "../card/card-suit.entity";
import { Decan } from "../card/decan.entity";
import { LenormandCard } from "../card/lenormand-card.entity";
import { PlayingCardSuit } from "../card/playing-card-suit.entity";
import { TarotCard } from "../card/tarot-card.entity";
import { AngelicChoir } from "../christianity/angelic-choir.entity";
import { ChoirSphere } from "../christianity/choir-sphere.entity";
import { Sin } from "../christianity/sin.entity";
import { Virtue } from "../christianity/virtue.entity";
import { Color } from "../element/color.entity";
import { Direction } from "../element/direction.entity";
import { ElementComposition } from "../element/element-composition.entity";
import { ElementOperator } from "../element/element-operator.entity";
import { Element } from "../element/element.entity";
import { Gemstone } from "../element/gemstone.entity";
import { KabbalahWorld } from "../element/kabbalah-world.entity";
import { Metal } from "../element/metal.entity";
import { NumberSubject } from "../element/number-subject.entity";
import { Season } from "../element/season.entity";
import { TimeOfDay } from "../element/time-of-day.entity";
import { AffirmationValidation } from "../generation/affirmation-validation.entity";
import { Affirmation } from "../generation/affirmation.entity";
import { GenerationRun } from "../generation/generation-run.entity";
import { LanguageModelCall } from "../generation/language-model-call.entity";
import { Model } from "../generation/model.entity";
import { RunDocument } from "../generation/run-document.entity";
import { RunSource } from "../generation/run-source.entity";
import { GrammaticalAspectExample } from "../grammar/grammatical-aspect-example.entity";
import { GrammaticalAspect } from "../grammar/grammatical-aspect.entity";
import { GrammaticalCombinationExample } from "../grammar/grammatical-combination-example.entity";
import { GrammaticalCombination } from "../grammar/grammatical-combination.entity";
import { GrammaticalDeixisExample } from "../grammar/grammatical-deixis-example.entity";
import { GrammaticalDeixis } from "../grammar/grammatical-deixis.entity";
import { GrammaticalFormExample } from "../grammar/grammatical-form-example.entity";
import { GrammaticalForm } from "../grammar/grammatical-form.entity";
import { GrammaticalMoodExample } from "../grammar/grammatical-mood-example.entity";
import { GrammaticalMood } from "../grammar/grammatical-mood.entity";
import { GrammaticalNumberExample } from "../grammar/grammatical-number-example.entity";
import { GrammaticalNumber } from "../grammar/grammatical-number.entity";
import { GrammaticalPersonExample } from "../grammar/grammatical-person-example.entity";
import { GrammaticalPerson } from "../grammar/grammatical-person.entity";
import { GrammaticalPolarityExample } from "../grammar/grammatical-polarity-example.entity";
import { GrammaticalPolarity } from "../grammar/grammatical-polarity.entity";
import { GrammaticalTenseExample } from "../grammar/grammatical-tense-example.entity";
import { GrammaticalTense } from "../grammar/grammatical-tense.entity";
import { GrammaticalVoiceExample } from "../grammar/grammatical-voice-example.entity";
import { GrammaticalVoice } from "../grammar/grammatical-voice.entity";
import { HandFinger } from "../hand/hand-finger.entity";
import { HandPhalanx } from "../hand/hand-phalanx.entity";
import { HandRegion } from "../hand/hand-region.entity";
import { PalmLine } from "../hand/palm-line.entity";
import { Chakra } from "../kabbalah/chakra.entity";
import { HebrewLetterClass } from "../kabbalah/hebrew-letter-class.entity";
import { HebrewLetter } from "../kabbalah/hebrew-letter.entity";
import { RuneAett } from "../kabbalah/rune-aett.entity";
import { Rune } from "../kabbalah/rune.entity";
import { Sefirah } from "../kabbalah/sefirah.entity";
import { Solfeggio } from "../kabbalah/solfeggio.entity";
import { SubjectCategory } from "../subject/subject-category.entity";
import { Subject } from "../subject/subject.entity";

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
