export {
  AFFIRMANCY_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
} from "./modules/database/data-source.constants";
export { DATABASE_ENVIRONMENT_SHAPE } from "./modules/database/database.constants";
export { DatabaseModule } from "./modules/database/database.module";
export { DatabaseService } from "./modules/database/database.service";
export { GrammarModule } from "./modules/grammar/grammar.module";
export { GrammarService } from "./modules/grammar/grammar.service";
export { GrammaticalAspect } from "./modules/grammar/grammatical-aspect.entity";
export { GrammaticalCombination } from "./modules/grammar/grammatical-combination.entity";
export { GrammaticalDeixis } from "./modules/grammar/grammatical-deixis.entity";
export { GrammaticalForm } from "./modules/grammar/grammatical-form.entity";
export { GrammaticalMood } from "./modules/grammar/grammatical-mood.entity";
export { GrammaticalNumber } from "./modules/grammar/grammatical-number.entity";
export { GrammaticalPerson } from "./modules/grammar/grammatical-person.entity";
export { GrammaticalPolarity } from "./modules/grammar/grammatical-polarity.entity";
export { GrammaticalTense } from "./modules/grammar/grammatical-tense.entity";
export { GrammaticalVoice } from "./modules/grammar/grammatical-voice.entity";
export { LookupBase } from "./modules/subject/lookup-base.entity";
export { SubjectBase } from "./modules/subject/subject-base.entity";
export { SubjectCategory } from "./modules/subject/subject-category.entity";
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
