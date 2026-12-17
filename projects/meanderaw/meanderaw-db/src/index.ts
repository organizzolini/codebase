export {
  DATABASE_ENTITIES,
  DATABASE_ENTITIES as MEANDERAW_DATABASE_ENTITIES,
  MEANDERAW_DATABASE_MIGRATIONS,
} from "./modules/database/data-source.constants";
// 📤 Exports
export { DATABASE_PROJECT as MEANDERAW_PROJECT } from "./modules/database/database.constants";
export {
  BIGINT_NUMBER_TRANSFORMER,
  UnknownCharacteristicError,
} from "./modules/database/database.constants";
export { DatabaseModule as MeanderawDatabaseModule } from "./modules/database/database.module";
export { DatabaseService as MeanderawDatabaseService } from "./modules/database/database.service";
export type {
  CharacteristicRecord,
  MeanderHolding,
  MeanderPatternShapeCount,
  MeanderRecord,
  MeanderShape,
  StoredCharacteristicValues,
} from "./modules/database/database.types";
export { Characteristic } from "./modules/database/modules/characteristic/characteristic.entities";
export { MeanderCharacteristic } from "./modules/database/modules/characteristic/meander-characteristic.entities";
export { Meander } from "./modules/database/modules/meander/meander.entities";
export { AggregateMarker } from "./modules/database/modules/meanderaw-database-aggregates/aggregate-marker.entities";
export { CharacteristicPairCount } from "./modules/database/modules/meanderaw-database-aggregates/characteristic-pair-count.entities";
export { CharacteristicShapeCount } from "./modules/database/modules/meanderaw-database-aggregates/characteristic-shape-count.entities";
export { CharacteristicValueCount } from "./modules/database/modules/meanderaw-database-aggregates/characteristic-value-count.entities";
export { MeanderawDatabaseAggregatesService } from "./modules/database/modules/meanderaw-database-aggregates/meanderaw-database-aggregates.service";
export { ShapeCount } from "./modules/database/modules/meanderaw-database-aggregates/shape-count.entities";
