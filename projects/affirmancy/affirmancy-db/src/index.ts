export { AstrologyModule } from "./modules/astrology/astrology.module";
export { AstrologyService } from "./modules/astrology/astrology.service";
export { AstrologyAsteroid } from "./modules/astrology/modules/celestial-body/modules/astrology-asteroid/astrology-asteroid.entities";
export { AstrologyNode } from "./modules/astrology/modules/celestial-body/modules/astrology-node/astrology-node.entities";
export { AstrologyPlanet } from "./modules/astrology/modules/celestial-body/modules/astrology-planet/astrology-planet.entities";
export { Weekday } from "./modules/astrology/modules/celestial-body/modules/weekday/weekday.entities";
export { AspectClass } from "./modules/astrology/modules/chart/modules/aspect-class/aspect-class.entities";
export { AstrologyAspect } from "./modules/astrology/modules/chart/modules/astrology-aspect/astrology-aspect.entities";
export { AstrologyHouse } from "./modules/astrology/modules/chart/modules/astrology-house/astrology-house.entities";
export { AstrologyDecan } from "./modules/astrology/modules/zodiac/modules/astrology-decan/astrology-decan.entities";
export { AstrologySignDecan } from "./modules/astrology/modules/zodiac/modules/astrology-sign-decan/astrology-sign-decan.entities";
export { AstrologySign } from "./modules/astrology/modules/zodiac/modules/astrology-sign/astrology-sign.entities";
export { Modality } from "./modules/astrology/modules/zodiac/modules/modality/modality.entities";
export { Polarity } from "./modules/astrology/modules/zodiac/modules/polarity/polarity.entities";
export { BodyRegion } from "./modules/body/body-region.entities";
export { BodyModule } from "./modules/body/body.module";
export { BodyService } from "./modules/body/body.service";
export { Chakra } from "./modules/body/modules/chakra/chakra.entities";
export { ChakraModule } from "./modules/body/modules/chakra/chakra.module";
export { ChakraService } from "./modules/body/modules/chakra/chakra.service";
export { HandModule } from "./modules/body/modules/hand/hand.module";
export { HandService } from "./modules/body/modules/hand/hand.service";
export { HandFinger } from "./modules/body/modules/hand/modules/hand-finger/hand-finger.entities";
export { HandPhalanx } from "./modules/body/modules/hand/modules/hand-phalanx/hand-phalanx.entities";
export { HandRegion } from "./modules/body/modules/hand/modules/hand-region/hand-region.entities";
export { PalmLine } from "./modules/body/modules/hand/modules/palm-line/palm-line.entities";
export { CardModule } from "./modules/card/card.module";
export { CardService } from "./modules/card/card.service";
export { CardDeck } from "./modules/card/modules/card-deck/card-deck.entities";
export { CardRank } from "./modules/card/modules/card-rank/card-rank.entities";
export { CardSuit } from "./modules/card/modules/card-suit/card-suit.entities";
export { LenormandCard } from "./modules/card/modules/lenormand-card/lenormand-card.entities";
export { PlayingCardSuit } from "./modules/card/modules/playing-card-suit/playing-card-suit.entities";
export { TarotCard } from "./modules/card/modules/tarot-card/tarot-card.entities";
export { ChristianityModule } from "./modules/christianity/christianity.module";
export { ChristianityService } from "./modules/christianity/christianity.service";
export { AngelicChoirSphere } from "./modules/christianity/modules/angelic-choir-sphere/angelic-choir-sphere.entities";
export { AngelicChoir } from "./modules/christianity/modules/angelic-choir/angelic-choir.entities";
export { Sin } from "./modules/christianity/modules/sin/sin.entities";
export { Virtue } from "./modules/christianity/modules/virtue/virtue.entities";
export {
  AFFIRMANCY_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
} from "./modules/database/data-source.constants";
export { DATABASE_ENVIRONMENT_SHAPE } from "./modules/database/database.constants";
export { DatabaseModule } from "./modules/database/database.module";
export { DatabaseService } from "./modules/database/database.service";
export type { SeedingService } from "./modules/database/database.types";
export { GrammarModule } from "./modules/database/modules/grammar/grammar.module";
export { GrammarService } from "./modules/database/modules/grammar/grammar.service";
export { GrammaticalDeixis } from "./modules/database/modules/grammar/modules/clausal-axes/modules/grammatical-deixis/grammatical-deixis.entities";
export { GrammaticalNumber } from "./modules/database/modules/grammar/modules/clausal-axes/modules/grammatical-number/grammatical-number.entities";
export { GrammaticalPerson } from "./modules/database/modules/grammar/modules/clausal-axes/modules/grammatical-person/grammatical-person.entities";
export { GrammaticalPolarity } from "./modules/database/modules/grammar/modules/clausal-axes/modules/grammatical-polarity/grammatical-polarity.entities";
export { GenerationModule } from "./modules/database/modules/grammar/modules/generation/generation.module";
export { GenerationService } from "./modules/database/modules/grammar/modules/generation/generation.service";
export type { AddAffirmationsInput } from "./modules/database/modules/grammar/modules/generation/generation.types";
export { Affirmation } from "./modules/database/modules/grammar/modules/generation/modules/affirmation/affirmation.entities";
export { GrammarExample } from "./modules/database/modules/grammar/modules/grammar/grammar-example.entities";
export { Grammar } from "./modules/database/modules/grammar/modules/grammar/grammar.entities";
export { GrammaticalAspect } from "./modules/database/modules/grammar/modules/verbal-axes/modules/grammatical-aspect/grammatical-aspect.entities";
export { GrammaticalForm } from "./modules/database/modules/grammar/modules/verbal-axes/modules/grammatical-form/grammatical-form.entities";
export { GrammaticalMood } from "./modules/database/modules/grammar/modules/verbal-axes/modules/grammatical-mood/grammatical-mood.entities";
export { GrammaticalTense } from "./modules/database/modules/grammar/modules/verbal-axes/modules/grammatical-tense/grammatical-tense.entities";
export { GrammaticalVoice } from "./modules/database/modules/grammar/modules/verbal-axes/modules/grammatical-voice/grammatical-voice.entities";
export { ElementModule } from "./modules/element/element.module";
export { ElementService } from "./modules/element/element.service";
export { Direction } from "./modules/element/modules/cycle/modules/direction/direction.entities";
export { Season } from "./modules/element/modules/cycle/modules/season/season.entities";
export { TimeOfDay } from "./modules/element/modules/cycle/modules/time-of-day/time-of-day.entities";
export { ElementComposition } from "./modules/element/modules/elemental/modules/element-composition/element-composition.entities";
export { ElementOperator } from "./modules/element/modules/elemental/modules/element-operator/element-operator.entities";
export { Element } from "./modules/element/modules/elemental/modules/element/element.entities";
export { Color } from "./modules/element/modules/material/modules/color/color.entities";
export { Gemstone } from "./modules/element/modules/material/modules/gemstone/gemstone.entities";
export { Metal } from "./modules/element/modules/material/modules/metal/metal.entities";
export { NumberSubject } from "./modules/element/modules/number-subject/number-subject.entities";
export { KabbalahModule } from "./modules/kabbalah/kabbalah.module";
export { KabbalahService } from "./modules/kabbalah/kabbalah.service";
export { HebrewLetterClass } from "./modules/kabbalah/modules/hebrew-letter-class/hebrew-letter-class.entities";
export { HebrewLetter } from "./modules/kabbalah/modules/hebrew-letter/hebrew-letter.entities";
export { KabbalahWorld } from "./modules/kabbalah/modules/kabbalah-world/kabbalah-world.entities";
export { KabbalahWorldModule } from "./modules/kabbalah/modules/kabbalah-world/kabbalah-world.module";
export { KabbalahWorldService } from "./modules/kabbalah/modules/kabbalah-world/kabbalah-world.service";
export { Sefirah } from "./modules/kabbalah/modules/sefirah/sefirah.entities";
export { GuidonianHandPositionSyllable } from "./modules/music/modules/guidonian-hand-position-syllable/guidonian-hand-position-syllable.entities";
export { GuidonianHandPosition } from "./modules/music/modules/guidonian-hand-position/guidonian-hand-position.entities";
export { Hexachord } from "./modules/music/modules/hexachord/hexachord.entities";
export { Pitch } from "./modules/music/modules/pitch/pitch.entities";
export { Solfeggio } from "./modules/music/modules/solfeggio/solfeggio.entities";
export { SolfeggioModule } from "./modules/music/modules/solfeggio/solfeggio.module";
export { SolfeggioService } from "./modules/music/modules/solfeggio/solfeggio.service";
export { MusicModule } from "./modules/music/music.module";
export { MusicService } from "./modules/music/music.service";
export { RuneAett } from "./modules/rune/modules/rune-aett/rune-aett.entities";
export { Rune } from "./modules/rune/modules/rune/rune.entities";
export { RuneModule } from "./modules/rune/rune.module";
export { RuneService } from "./modules/rune/rune.service";
export { LookupBase } from "./modules/subject/modules/lookup-base/lookup-base.entities";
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
