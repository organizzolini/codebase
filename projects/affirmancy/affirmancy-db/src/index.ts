export {
  AFFIRMANCY_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
} from "./modules/database/data-source.constants";
export { DATABASE_ENVIRONMENT_SHAPE } from "./modules/database/database.constants";
export { DatabaseModule } from "./modules/database/database.module";
export { DatabaseService } from "./modules/database/database.service";
export type { SeedingService } from "./modules/database/database.types";
export { GrammarModule } from "./modules/grammar/grammar.module";
export { GrammarService } from "./modules/grammar/grammar.service";
export { GenerationModule } from "./modules/grammar/modules/generation/generation.module";
export { GenerationService } from "./modules/grammar/modules/generation/generation.service";
export type { AddAffirmationsInput } from "./modules/grammar/modules/generation/generation.types";
export { Affirmation } from "./modules/grammar/modules/generation/modules/affirmation/affirmation.entities";
export { GrammarExample } from "./modules/grammar/modules/grammar/grammar-example.entities";
export { Grammar } from "./modules/grammar/modules/grammar/grammar.entities";
export { GrammaticalAspect } from "./modules/grammar/modules/grammar/modules/grammatical-aspect/grammatical-aspect.entities";
export { GrammaticalDeixis } from "./modules/grammar/modules/grammar/modules/grammatical-deixis/grammatical-deixis.entities";
export { GrammaticalForm } from "./modules/grammar/modules/grammar/modules/grammatical-form/grammatical-form.entities";
export { GrammaticalMood } from "./modules/grammar/modules/grammar/modules/grammatical-form/modules/grammatical-mood/grammatical-mood.entities";
export { GrammaticalNumber } from "./modules/grammar/modules/grammar/modules/grammatical-number/grammatical-number.entities";
export { GrammaticalPerson } from "./modules/grammar/modules/grammar/modules/grammatical-person/grammatical-person.entities";
export { GrammaticalPolarity } from "./modules/grammar/modules/grammar/modules/grammatical-polarity/grammatical-polarity.entities";
export { GrammaticalTense } from "./modules/grammar/modules/grammar/modules/grammatical-tense/grammatical-tense.entities";
export { GrammaticalVoice } from "./modules/grammar/modules/grammar/modules/grammatical-voice/grammatical-voice.entities";
export { LookupBase } from "./modules/subject/modules/lookup-base/lookup-base.entities";
export { AstrologyModule } from "./modules/subject/modules/subject/modules/astrology/astrology.module";
export { AstrologyService } from "./modules/subject/modules/subject/modules/astrology/astrology.service";
export { AstrologyAspect } from "./modules/subject/modules/subject/modules/astrology/modules/astrology-aspect/astrology-aspect.entities";
export { AspectClass } from "./modules/subject/modules/subject/modules/astrology/modules/astrology-aspect/modules/aspect-class/aspect-class.entities";
export { AstrologyAsteroid } from "./modules/subject/modules/subject/modules/astrology/modules/astrology-asteroid/astrology-asteroid.entities";
export { AstrologyHouse } from "./modules/subject/modules/subject/modules/astrology/modules/astrology-house/astrology-house.entities";
export { AstrologyNode } from "./modules/subject/modules/subject/modules/astrology/modules/astrology-node/astrology-node.entities";
export { AstrologyPlanet } from "./modules/subject/modules/subject/modules/astrology/modules/astrology-planet/astrology-planet.entities";
export { Weekday } from "./modules/subject/modules/subject/modules/astrology/modules/astrology-planet/modules/weekday/weekday.entities";
export { AstrologySign } from "./modules/subject/modules/subject/modules/astrology/modules/astrology-sign/astrology-sign.entities";
export { AstrologyDecan } from "./modules/subject/modules/subject/modules/astrology/modules/astrology-sign/modules/astrology-sign-decan/astrology-decan.entities";
export { AstrologySignDecan } from "./modules/subject/modules/subject/modules/astrology/modules/astrology-sign/modules/astrology-sign-decan/astrology-sign-decan.entities";
export { Modality } from "./modules/subject/modules/subject/modules/astrology/modules/astrology-sign/modules/modality/modality.entities";
export { Polarity } from "./modules/subject/modules/subject/modules/astrology/modules/astrology-sign/modules/polarity/polarity.entities";
export { BodyRegion } from "./modules/subject/modules/subject/modules/body/body-region.entities";
export { BodyModule } from "./modules/subject/modules/subject/modules/body/body.module";
export { BodyService } from "./modules/subject/modules/subject/modules/body/body.service";
export { Chakra } from "./modules/subject/modules/subject/modules/body/modules/chakra/chakra.entities";
export { ChakraModule } from "./modules/subject/modules/subject/modules/body/modules/chakra/chakra.module";
export { ChakraService } from "./modules/subject/modules/subject/modules/body/modules/chakra/chakra.service";
export { HandModule } from "./modules/subject/modules/subject/modules/body/modules/hand/hand.module";
export { HandService } from "./modules/subject/modules/subject/modules/body/modules/hand/hand.service";
export { HandFinger } from "./modules/subject/modules/subject/modules/body/modules/hand/modules/hand-finger/hand-finger.entities";
export { HandPhalanx } from "./modules/subject/modules/subject/modules/body/modules/hand/modules/hand-phalanx/hand-phalanx.entities";
export { HandRegion } from "./modules/subject/modules/subject/modules/body/modules/hand/modules/hand-region/hand-region.entities";
export { PalmLine } from "./modules/subject/modules/subject/modules/body/modules/hand/modules/palm-line/palm-line.entities";
export { CardModule } from "./modules/subject/modules/subject/modules/card/card.module";
export { CardService } from "./modules/subject/modules/subject/modules/card/card.service";
export { CardDeck } from "./modules/subject/modules/subject/modules/card/modules/card-deck/card-deck.entities";
export { CardRank } from "./modules/subject/modules/subject/modules/card/modules/card-rank/card-rank.entities";
export { CardSuit } from "./modules/subject/modules/subject/modules/card/modules/card-suit/card-suit.entities";
export { LenormandCard } from "./modules/subject/modules/subject/modules/card/modules/lenormand-card/lenormand-card.entities";
export { PlayingCardSuit } from "./modules/subject/modules/subject/modules/card/modules/playing-card-suit/playing-card-suit.entities";
export { TarotCard } from "./modules/subject/modules/subject/modules/card/modules/tarot-card/tarot-card.entities";
export { ChristianityModule } from "./modules/subject/modules/subject/modules/christianity/christianity.module";
export { ChristianityService } from "./modules/subject/modules/subject/modules/christianity/christianity.service";
export { AngelicChoirSphere } from "./modules/subject/modules/subject/modules/christianity/modules/angelic-choir-sphere/angelic-choir-sphere.entities";
export { AngelicChoir } from "./modules/subject/modules/subject/modules/christianity/modules/angelic-choir/angelic-choir.entities";
export { Sin } from "./modules/subject/modules/subject/modules/christianity/modules/sin/sin.entities";
export { Virtue } from "./modules/subject/modules/subject/modules/christianity/modules/virtue/virtue.entities";
export { ElementModule } from "./modules/subject/modules/subject/modules/element/element.module";
export { ElementService } from "./modules/subject/modules/subject/modules/element/element.service";
export { Color } from "./modules/subject/modules/subject/modules/element/modules/color/color.entities";
export { Gemstone } from "./modules/subject/modules/subject/modules/element/modules/color/modules/gemstone/gemstone.entities";
export { Direction } from "./modules/subject/modules/subject/modules/element/modules/direction/direction.entities";
export { Element } from "./modules/subject/modules/subject/modules/element/modules/element/element.entities";
export { ElementComposition } from "./modules/subject/modules/subject/modules/element/modules/element/modules/element-composition/element-composition.entities";
export { ElementOperator } from "./modules/subject/modules/subject/modules/element/modules/element/modules/element-operator/element-operator.entities";
export { Metal } from "./modules/subject/modules/subject/modules/element/modules/metal/metal.entities";
export { NumberSubject } from "./modules/subject/modules/subject/modules/element/modules/number-subject/number-subject.entities";
export { Season } from "./modules/subject/modules/subject/modules/element/modules/season/season.entities";
export { TimeOfDay } from "./modules/subject/modules/subject/modules/element/modules/time-of-day/time-of-day.entities";
export { KabbalahModule } from "./modules/subject/modules/subject/modules/kabbalah/kabbalah.module";
export { KabbalahService } from "./modules/subject/modules/subject/modules/kabbalah/kabbalah.service";
export { HebrewLetterClass } from "./modules/subject/modules/subject/modules/kabbalah/modules/hebrew-letter-class/hebrew-letter-class.entities";
export { HebrewLetter } from "./modules/subject/modules/subject/modules/kabbalah/modules/hebrew-letter/hebrew-letter.entities";
export { KabbalahWorld } from "./modules/subject/modules/subject/modules/kabbalah/modules/kabbalah-world/kabbalah-world.entities";
export { KabbalahWorldModule } from "./modules/subject/modules/subject/modules/kabbalah/modules/kabbalah-world/kabbalah-world.module";
export { KabbalahWorldService } from "./modules/subject/modules/subject/modules/kabbalah/modules/kabbalah-world/kabbalah-world.service";
export { Sefirah } from "./modules/subject/modules/subject/modules/kabbalah/modules/sefirah/sefirah.entities";
export { GuidonianHandPositionSyllable } from "./modules/subject/modules/subject/modules/music/modules/guidonian-hand-position-syllable/guidonian-hand-position-syllable.entities";
export { GuidonianHandPosition } from "./modules/subject/modules/subject/modules/music/modules/guidonian-hand-position/guidonian-hand-position.entities";
export { Hexachord } from "./modules/subject/modules/subject/modules/music/modules/hexachord/hexachord.entities";
export { Pitch } from "./modules/subject/modules/subject/modules/music/modules/pitch/pitch.entities";
export { Solfeggio } from "./modules/subject/modules/subject/modules/music/modules/solfeggio/solfeggio.entities";
export { SolfeggioModule } from "./modules/subject/modules/subject/modules/music/modules/solfeggio/solfeggio.module";
export { SolfeggioService } from "./modules/subject/modules/subject/modules/music/modules/solfeggio/solfeggio.service";
export { MusicModule } from "./modules/subject/modules/subject/modules/music/music.module";
export { MusicService } from "./modules/subject/modules/subject/modules/music/music.service";
export { RuneAett } from "./modules/subject/modules/subject/modules/rune/modules/rune-aett/rune-aett.entities";
export { Rune } from "./modules/subject/modules/subject/modules/rune/modules/rune/rune.entities";
export { RuneModule } from "./modules/subject/modules/subject/modules/rune/rune.module";
export { RuneService } from "./modules/subject/modules/subject/modules/rune/rune.service";
export type {
  SubjectEntity,
  SubjectReference,
  SubjectType,
} from "./modules/subject/modules/subject/subject-type.types";
export { Subject } from "./modules/subject/modules/subject/subject.entities";
export { SymbolicEntity } from "./modules/subject/modules/symbolic/symbolic.entities";
export {
  SUBJECT_ENTITIES,
  SUBJECT_TYPES,
} from "./modules/subject/subject.constants";
export { SubjectModule } from "./modules/subject/subject.module";
export { SubjectService } from "./modules/subject/subject.service";
export type {
  LookupSeed,
  SubjectSeed,
  SymbolicSeed,
} from "./modules/subject/subject.types";
export {
  findSubject,
  subjectEntityOf,
} from "./modules/subject/subject.utilities";
// 📤 Exports
export {
  getRepositoryToken,
  InjectRepository,
  TypeOrmModule,
} from "@nestjs/typeorm";
