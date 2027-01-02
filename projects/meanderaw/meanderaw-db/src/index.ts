// 📤 Exports
export {
  DATABASE_ENTITIES,
  DATABASE_ENTITIES as MEANDERAW_DATABASE_ENTITIES,
  MEANDERAW_DATABASE_MIGRATIONS,
} from "./modules/database/data-source.constants";
export {
  BIGINT_NUMBER_TRANSFORMER,
  DATABASE_PROJECT as MEANDERAW_PROJECT,
} from "./modules/database/database.constants";
export { DatabaseModule as MeanderawDatabaseModule } from "./modules/database/database.module";
export { DatabaseService as MeanderawDatabaseService } from "./modules/database/database.service";
export { AttributeExpression } from "./modules/database/modules/attribute/attribute-expression.entities";
export { Attribute } from "./modules/database/modules/attribute/attribute.entities";
export type { AttributeKind } from "./modules/database/modules/attribute/attribute.types";
export { Meander } from "./modules/database/modules/meander/meander.entities";
export type {
  MeanderRecord,
  MeanderShape,
} from "./modules/database/modules/meander/meander.types";
