export { AstrologyModule } from "./modules/astrology/astrology.module";
export { AstrologyService } from "./modules/astrology/astrology.service";
export { AstrologyAsteroid } from "./modules/astrology/modules/celestial-body/modules/astrology-asteroid/astrology-asteroid.entity";
export { AstrologyNode } from "./modules/astrology/modules/celestial-body/modules/astrology-node/astrology-node.entity";
export { AstrologyPlanet } from "./modules/astrology/modules/celestial-body/modules/astrology-planet/astrology-planet.entity";
export { Weekday } from "./modules/astrology/modules/celestial-body/modules/weekday/weekday.entity";
export { AspectClass } from "./modules/astrology/modules/chart/modules/aspect-class/aspect-class.entity";
export { AstrologyAspect } from "./modules/astrology/modules/chart/modules/astrology-aspect/astrology-aspect.entity";
export { AstrologyHouse } from "./modules/astrology/modules/chart/modules/astrology-house/astrology-house.entity";
export { AstrologyDecan } from "./modules/astrology/modules/zodiac/modules/astrology-decan/astrology-decan.entity";
export { AstrologySignDecan } from "./modules/astrology/modules/zodiac/modules/astrology-sign-decan/astrology-sign-decan.entity";
export { AstrologySign } from "./modules/astrology/modules/zodiac/modules/astrology-sign/astrology-sign.entity";
export { Modality } from "./modules/astrology/modules/zodiac/modules/modality/modality.entity";
export { Polarity } from "./modules/astrology/modules/zodiac/modules/polarity/polarity.entity";
export { BodyRegion } from "./modules/body/body-region.entity";
export { BodyModule } from "./modules/body/body.module";
export { BodyService } from "./modules/body/body.service";
export { Chakra } from "./modules/body/modules/chakra/chakra.entity";
export { ChakraModule } from "./modules/body/modules/chakra/chakra.module";
export { ChakraService } from "./modules/body/modules/chakra/chakra.service";
export { HandModule } from "./modules/body/modules/hand/hand.module";
export { HandService } from "./modules/body/modules/hand/hand.service";
export { HandFinger } from "./modules/body/modules/hand/modules/hand-finger/hand-finger.entity";
export { HandPhalanx } from "./modules/body/modules/hand/modules/hand-phalanx/hand-phalanx.entity";
export { HandRegion } from "./modules/body/modules/hand/modules/hand-region/hand-region.entity";
export { PalmLine } from "./modules/body/modules/hand/modules/palm-line/palm-line.entity";
export { CardModule } from "./modules/card/card.module";
export { CardService } from "./modules/card/card.service";
export { CardDeck } from "./modules/card/modules/card-deck/card-deck.entity";
export { CardRank } from "./modules/card/modules/card-rank/card-rank.entity";
export { CardSuit } from "./modules/card/modules/card-suit/card-suit.entity";
export { LenormandCard } from "./modules/card/modules/lenormand-card/lenormand-card.entity";
export { PlayingCardSuit } from "./modules/card/modules/playing-card-suit/playing-card-suit.entity";
export { TarotCard } from "./modules/card/modules/tarot-card/tarot-card.entity";
export { ChristianityModule } from "./modules/christianity/christianity.module";
export { ChristianityService } from "./modules/christianity/christianity.service";
export { AngelicChoirSphere } from "./modules/christianity/modules/angelic-choir-sphere/angelic-choir-sphere.entity";
export { AngelicChoir } from "./modules/christianity/modules/angelic-choir/angelic-choir.entity";
export { Sin } from "./modules/christianity/modules/sin/sin.entity";
export { Virtue } from "./modules/christianity/modules/virtue/virtue.entity";
export {
  AFFIRMANCY_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
} from "./modules/database/data-source.constants";
export { DATABASE_ENVIRONMENT_SHAPE } from "./modules/database/database.constants";
export { DatabaseModule } from "./modules/database/database.module";
export { DatabaseService } from "./modules/database/database.service";
export type { SeedingService } from "./modules/database/database.types";
export { ElementModule } from "./modules/element/element.module";
export { ElementService } from "./modules/element/element.service";
export { Direction } from "./modules/element/modules/cycle/modules/direction/direction.entity";
export { Season } from "./modules/element/modules/cycle/modules/season/season.entity";
export { TimeOfDay } from "./modules/element/modules/cycle/modules/time-of-day/time-of-day.entity";
export { ElementComposition } from "./modules/element/modules/elemental/modules/element-composition/element-composition.entity";
export { ElementOperator } from "./modules/element/modules/elemental/modules/element-operator/element-operator.entity";
export { Element } from "./modules/element/modules/elemental/modules/element/element.entity";
export { Color } from "./modules/element/modules/material/modules/color/color.entity";
export { Gemstone } from "./modules/element/modules/material/modules/gemstone/gemstone.entity";
export { Metal } from "./modules/element/modules/material/modules/metal/metal.entity";
export { NumberSubject } from "./modules/element/modules/number-subject/number-subject.entity";
export { GrammarModule } from "./modules/grammar/grammar.module";
export { GrammarService } from "./modules/grammar/grammar.service";
export { GrammaticalDeixis } from "./modules/grammar/modules/clausal-axes/modules/grammatical-deixis/grammatical-deixis.entity";
export { GrammaticalNumber } from "./modules/grammar/modules/clausal-axes/modules/grammatical-number/grammatical-number.entity";
export { GrammaticalPerson } from "./modules/grammar/modules/clausal-axes/modules/grammatical-person/grammatical-person.entity";
export { GrammaticalPolarity } from "./modules/grammar/modules/clausal-axes/modules/grammatical-polarity/grammatical-polarity.entity";
export { GenerationModule } from "./modules/grammar/modules/generation/generation.module";
export { GenerationService } from "./modules/grammar/modules/generation/generation.service";
export type { AddAffirmationsInput } from "./modules/grammar/modules/generation/generation.types";
export { Affirmation } from "./modules/grammar/modules/generation/modules/affirmation/affirmation.entity";
export { GrammarExample } from "./modules/grammar/modules/grammar/grammar-example.entity";
export { Grammar } from "./modules/grammar/modules/grammar/grammar.entity";
export { GrammaticalAspect } from "./modules/grammar/modules/verbal-axes/modules/grammatical-aspect/grammatical-aspect.entity";
export { GrammaticalForm } from "./modules/grammar/modules/verbal-axes/modules/grammatical-form/grammatical-form.entity";
export { GrammaticalMood } from "./modules/grammar/modules/verbal-axes/modules/grammatical-mood/grammatical-mood.entity";
export { GrammaticalTense } from "./modules/grammar/modules/verbal-axes/modules/grammatical-tense/grammatical-tense.entity";
export { GrammaticalVoice } from "./modules/grammar/modules/verbal-axes/modules/grammatical-voice/grammatical-voice.entity";
export { KabbalahModule } from "./modules/kabbalah/kabbalah.module";
export { KabbalahService } from "./modules/kabbalah/kabbalah.service";
export { HebrewLetterClass } from "./modules/kabbalah/modules/hebrew-letter-class/hebrew-letter-class.entity";
export { HebrewLetter } from "./modules/kabbalah/modules/hebrew-letter/hebrew-letter.entity";
export { KabbalahWorld } from "./modules/kabbalah/modules/kabbalah-world/kabbalah-world.entity";
export { KabbalahWorldModule } from "./modules/kabbalah/modules/kabbalah-world/kabbalah-world.module";
export { KabbalahWorldService } from "./modules/kabbalah/modules/kabbalah-world/kabbalah-world.service";
export { Sefirah } from "./modules/kabbalah/modules/sefirah/sefirah.entity";
export { GuidonianHandPositionSyllable } from "./modules/music/modules/guidonian-hand-position-syllable/guidonian-hand-position-syllable.entity";
export { GuidonianHandPosition } from "./modules/music/modules/guidonian-hand-position/guidonian-hand-position.entity";
export { Hexachord } from "./modules/music/modules/hexachord/hexachord.entity";
export { Pitch } from "./modules/music/modules/pitch/pitch.entity";
export { Solfeggio } from "./modules/music/modules/solfeggio/solfeggio.entity";
export { SolfeggioModule } from "./modules/music/modules/solfeggio/solfeggio.module";
export { SolfeggioService } from "./modules/music/modules/solfeggio/solfeggio.service";
export { MusicModule } from "./modules/music/music.module";
export { MusicService } from "./modules/music/music.service";
export { RuneAett } from "./modules/rune/modules/rune-aett/rune-aett.entity";
export { Rune } from "./modules/rune/modules/rune/rune.entity";
export { RuneModule } from "./modules/rune/rune.module";
export { RuneService } from "./modules/rune/rune.service";
export { LookupBase } from "./modules/subject/modules/lookup-base/lookup-base.entity";
export type {
  SubjectEntity,
  SubjectReference,
  SubjectType,
} from "./modules/subject/modules/subject/subject-type.types";
export { Subject } from "./modules/subject/modules/subject/subject.entity";
export { SymbolicEntity } from "./modules/subject/modules/symbolic/symbolic.entity";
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
