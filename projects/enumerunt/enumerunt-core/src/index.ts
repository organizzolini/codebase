// 📤 Exports
export { ClassifyModule } from "./modules/classify/classify.module";
export { ClassifyService } from "./modules/classify/classify.service";
export type { RangeContext, TagSlug } from "./modules/classify/classify.types";
export {
  classify,
  createRangeContext,
  untouchableSearchBound,
} from "./modules/classify/classify.utilities";
export { DivisorsModule } from "./modules/divisors/divisors.module";
export { DivisorsService } from "./modules/divisors/divisors.service";
export type { DivisorVariant } from "./modules/divisors/divisors.types";
export {
  abundancy,
  aliquotSum,
  divisorCount,
  divisors,
  divisorSum,
  factorize,
} from "./modules/divisors/divisors.utilities";
export { FriendlinessModule } from "./modules/friendliness/friendliness.module";
export { FriendlinessService } from "./modules/friendliness/friendliness.service";
export type { Friendliness } from "./modules/friendliness/friendliness.types";
export { friendliness } from "./modules/friendliness/friendliness.utilities";
export { DEFAULT_SEQUENCE_CAPS } from "./modules/sequences/sequences.constants";
export { SequencesModule } from "./modules/sequences/sequences.module";
export { SequencesService } from "./modules/sequences/sequences.service";
export type {
  FateException,
  SequenceCaps,
  SequenceFate,
  SequenceKind,
} from "./modules/sequences/sequences.types";
export {
  follow,
  followWithExceptions,
} from "./modules/sequences/sequences.utilities";
