// 📤 Exports
export {
  DATABASE_ENTITIES,
  DATABASE_ENTITIES as MEANDERAW_DATABASE_ENTITIES,
  MEANDERAW_DATABASE_MIGRATIONS,
} from "./modules/database/data-source.constants";
export {
  BIGINT_NUMBER_TRANSFORMER,
  DATABASE_PROJECT as MEANDERAW_PROJECT,
  UnknownCharacteristicError,
} from "./modules/database/database.constants";
export { DatabaseModule as MeanderawDatabaseModule } from "./modules/database/database.module";
export { DatabaseService as MeanderawDatabaseService } from "./modules/database/database.service";
export { Characteristic } from "./modules/database/modules/characteristic/characteristic.entities";
export type {
  CharacteristicRecord,
  StoredCharacteristicValues,
} from "./modules/database/modules/characteristic/characteristic.types";
export { MeanderCharacteristic } from "./modules/database/modules/characteristic/meander-characteristic.entities";
export { Meander } from "./modules/database/modules/meander/meander.entities";
export type {
  MeanderRecord,
  MeanderShape,
} from "./modules/database/modules/meander/meander.types";
export {
  AggregateMarker,
  CharacteristicPairCount,
  CharacteristicShapeCount,
  CharacteristicValueCount,
  ShapeCount,
} from "./modules/database/modules/meanderaw-database-aggregates/meanderaw-database-aggregates.entities";
export { MeanderawDatabaseAggregatesService } from "./modules/database/modules/meanderaw-database-aggregates/meanderaw-database-aggregates.service";
export type {
  MeanderHolding,
  MeanderPatternShapeCount,
} from "./modules/database/modules/meanderaw-database-patterns/meanderaw-database-patterns.types";
export {
  MeanderTag,
  Tag,
  TagTree,
} from "./modules/database/modules/tag/tag.entities";
export { refreshTagTrees } from "./modules/database/modules/tag/tag.utilities";
export { PATTERN_DEFINITIONS } from "./modules/database/modules/view/pattern-definitions.constants";
export { View } from "./modules/database/modules/view/view.entities";
export type {
  PatternDefinition,
  PatternRule,
} from "./modules/database/modules/view/view.types";
