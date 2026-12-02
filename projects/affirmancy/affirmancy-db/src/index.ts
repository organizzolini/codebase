export { AspectClass } from "./modules/astrology/aspect-class.entity";
export { AstrologyAspect } from "./modules/astrology/astrology-aspect.entity";
export { AstrologyAsteroid } from "./modules/astrology/astrology-asteroid.entity";
export { AstrologyHouse } from "./modules/astrology/astrology-house.entity";
export { AstrologyNode } from "./modules/astrology/astrology-node.entity";
export { AstrologyPlanet } from "./modules/astrology/astrology-planet.entity";
export { AstrologySign } from "./modules/astrology/astrology-sign.entity";
export { AstrologyModule } from "./modules/astrology/astrology.module";
export { AstrologyService } from "./modules/astrology/astrology.service";
export { Modality } from "./modules/astrology/modality.entity";
export { Polarity } from "./modules/astrology/polarity.entity";
export { Weekday } from "./modules/astrology/weekday.entity";
export { BodyRegion } from "./modules/body/body-region.entity";
export { BodyModule } from "./modules/body/body.module";
export { BodyService } from "./modules/body/body.service";
export { CardDeck } from "./modules/card/card-deck.entity";
export { CardRank } from "./modules/card/card-rank.entity";
export { CardSuit } from "./modules/card/card-suit.entity";
export { CardModule } from "./modules/card/card.module";
export { CardService } from "./modules/card/card.service";
export { Decan } from "./modules/card/decan.entity";
export { LenormandCard } from "./modules/card/lenormand-card.entity";
export { PlayingCardSuit } from "./modules/card/playing-card-suit.entity";
export { TarotCard } from "./modules/card/tarot-card.entity";
export { AngelicChoir } from "./modules/christianity/angelic-choir.entity";
export { ChoirSphere } from "./modules/christianity/choir-sphere.entity";
export { ChristianityModule } from "./modules/christianity/christianity.module";
export { ChristianityService } from "./modules/christianity/christianity.service";
export { Sin } from "./modules/christianity/sin.entity";
export { Virtue } from "./modules/christianity/virtue.entity";
export {
  AFFIRMANCY_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
} from "./modules/database/data-source.constants";
export { DATABASE_ENVIRONMENT_SHAPE } from "./modules/database/database.constants";
export { DatabaseModule } from "./modules/database/database.module";
export { DatabaseService } from "./modules/database/database.service";
export { Color } from "./modules/element/color.entity";
export { Direction } from "./modules/element/direction.entity";
export { ElementComposition } from "./modules/element/element-composition.entity";
export { ElementOperator } from "./modules/element/element-operator.entity";
export { Element } from "./modules/element/element.entity";
export { ElementModule } from "./modules/element/element.module";
export { ElementService } from "./modules/element/element.service";
export { Gemstone } from "./modules/element/gemstone.entity";
export { KabbalahWorld } from "./modules/element/kabbalah-world.entity";
export { Metal } from "./modules/element/metal.entity";
export { NumberSubject } from "./modules/element/number-subject.entity";
export { Season } from "./modules/element/season.entity";
export { TimeOfDay } from "./modules/element/time-of-day.entity";
export { AffirmationValidation } from "./modules/generation/affirmation-validation.entity";
export { Affirmation } from "./modules/generation/affirmation.entity";
export { GenerationRun } from "./modules/generation/generation-run.entity";
export { GenerationModule } from "./modules/generation/generation.module";
export { GenerationService } from "./modules/generation/generation.service";
export type {
  AddAffirmationInput,
  AddCallInput,
  AddDocumentInput,
  AddSourceInput,
  AddValidationInput,
  CreateRunInput,
  GenerationRunKind,
  GenerationRunStatus,
  LanguageModelCallStage,
  LanguageModelCallTier,
  RunDocumentKind,
  ValidationCriterion,
} from "./modules/generation/generation.types";
export { LanguageModelCall } from "./modules/generation/language-model-call.entity";
export { Model } from "./modules/generation/model.entity";
export { RunDocument } from "./modules/generation/run-document.entity";
export { RunSource } from "./modules/generation/run-source.entity";
export { GrammarModule } from "./modules/grammar/grammar.module";
export { GrammarService } from "./modules/grammar/grammar.service";
export { GrammaticalAspect } from "./modules/grammar/grammatical-aspect.entity";
export { GrammaticalCombinationExample } from "./modules/grammar/grammatical-combination-example.entity";
export { GrammaticalCombination } from "./modules/grammar/grammatical-combination.entity";
export { GrammaticalDeixis } from "./modules/grammar/grammatical-deixis.entity";
export { GrammaticalForm } from "./modules/grammar/grammatical-form.entity";
export { GrammaticalMood } from "./modules/grammar/grammatical-mood.entity";
export { GrammaticalNumber } from "./modules/grammar/grammatical-number.entity";
export { GrammaticalPerson } from "./modules/grammar/grammatical-person.entity";
export { GrammaticalPolarity } from "./modules/grammar/grammatical-polarity.entity";
export { GrammaticalTense } from "./modules/grammar/grammatical-tense.entity";
export { GrammaticalVoice } from "./modules/grammar/grammatical-voice.entity";
export { HandFinger } from "./modules/hand/hand-finger.entity";
export { HandPhalanx } from "./modules/hand/hand-phalanx.entity";
export { HandRegion } from "./modules/hand/hand-region.entity";
export { HandModule } from "./modules/hand/hand.module";
export { HandService } from "./modules/hand/hand.service";
export { PalmLine } from "./modules/hand/palm-line.entity";
export { Chakra } from "./modules/kabbalah/chakra.entity";
export { HebrewLetterClass } from "./modules/kabbalah/hebrew-letter-class.entity";
export { HebrewLetter } from "./modules/kabbalah/hebrew-letter.entity";
export { KabbalahModule } from "./modules/kabbalah/kabbalah.module";
export { KabbalahService } from "./modules/kabbalah/kabbalah.service";
export { RuneAett } from "./modules/kabbalah/rune-aett.entity";
export { Rune } from "./modules/kabbalah/rune.entity";
export { Sefirah } from "./modules/kabbalah/sefirah.entity";
export { Solfeggio } from "./modules/kabbalah/solfeggio.entity";
export { LookupBase } from "./modules/subject/lookup-base.entity";
export { SubjectBase } from "./modules/subject/subject-base.entity";
export { SubjectCategory } from "./modules/subject/subject-category.entity";
export { SubjectDetail } from "./modules/subject/subject-detail.entity";
export { Subject } from "./modules/subject/subject.entity";
export { SubjectModule } from "./modules/subject/subject.module";
export { SubjectService } from "./modules/subject/subject.service";
export type {
  LookupSeed,
  SubjectCategorySeed,
  SubjectSeed,
  SymbolicSeed,
} from "./modules/subject/subject.types";
export { SymbolicEntity } from "./modules/subject/symbolic.entity";
// 📤 Exports
export { InjectRepository, TypeOrmModule } from "@nestjs/typeorm";
