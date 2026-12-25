// 📤 Exports
export {
  MEASURES,
  METRICS,
} from "./modules/catalog/catalog-measures.constants";
export { CatalogModule } from "./modules/catalog/catalog.module";
export { CatalogService } from "./modules/catalog/catalog.service";
export type {
  AttributeDefinition,
  AttributeSlug,
  BucketBounds,
  BucketDefinition,
  BucketSlug,
  RootDefinition,
  RootSlug,
} from "./modules/catalog/catalog.types";
export {
  ATTRIBUTES,
  IMPLIED_VALUES,
  ROOTS,
} from "./modules/catalog/modules/attributes/attributes.constants";
export {
  BELOW_ONE,
  BUCKETS,
  POWER_OF_TEN_STARTS,
} from "./modules/catalog/modules/buckets/buckets.constants";
export {
  bucketBoundsOf,
  bucketNameOf,
} from "./modules/catalog/modules/buckets/buckets.utilities";
export { FIELDS } from "./modules/catalog/modules/fields/fields.constants";
export { OEIS_SEQUENCES } from "./modules/catalog/modules/tags/oeis.constants";
export {
  CARRIED_BRANCHES,
  childrenOf,
  FRIENDLINESS_TAG,
  isBelow,
  NO_KNOWN_MEMBERS,
  NO_MEMBERS_IN_RANGE,
  TAG_ANCESTORS,
  TAGS,
} from "./modules/catalog/modules/tags/tags.constants";
export { ClassifyModule } from "./modules/classify/classify.module";
export { ClassifyService } from "./modules/classify/classify.service";
export type { RangeContext, TagSlug } from "./modules/classify/classify.types";
export {
  classify,
  createRangeContext,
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
export { SequencesModule } from "./modules/sequences/sequences.module";
export { SequencesService } from "./modules/sequences/sequences.service";
export type {
  SequenceFate,
  SequenceFates,
  SequenceKind,
} from "./modules/sequences/sequences.types";
export {
  sequenceFateOf,
  sequenceFates,
} from "./modules/sequences/sequences.utilities";
export { SievesModule } from "./modules/sieves/sieves.module";
export { SievesService } from "./modules/sieves/sieves.service";
export { primeDivisors } from "./modules/sieves/sieves.utilities";
