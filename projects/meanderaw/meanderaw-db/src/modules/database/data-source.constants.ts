import "reflect-metadata";

import { createDataSource } from "@codebase/persistence";

import { Migration1795470728582 } from "../../../migrations/1795470728582-migration";
import { Migration1796600000000 } from "../../../migrations/1796600000000-migration";

import { DATABASE_PROJECT } from "./database.constants";
import { Characteristic } from "./modules/characteristic/characteristic.entities";
import { MeanderCharacteristic } from "./modules/characteristic/meander-characteristic.entities";
import { Meander } from "./modules/meander/meander.entities";
import { AggregateMarker } from "./modules/meanderaw-database-aggregates/aggregate-marker.entities";
import { CharacteristicPairCount } from "./modules/meanderaw-database-aggregates/characteristic-pair-count.entities";
import { CharacteristicShapeCount } from "./modules/meanderaw-database-aggregates/characteristic-shape-count.entities";
import { CharacteristicValueCount } from "./modules/meanderaw-database-aggregates/characteristic-value-count.entities";
import { ShapeCount } from "./modules/meanderaw-database-aggregates/shape-count.entities";

// 🔐 Private Constants

// 🔑 Public Constants

/** Tables shared by every meanderaw-schema app. */
export const DATABASE_ENTITIES = [
  AggregateMarker,
  Characteristic,
  CharacteristicPairCount,
  CharacteristicShapeCount,
  CharacteristicValueCount,
  Meander,
  MeanderCharacteristic,
  ShapeCount,
] as const;

/** All migrations in order, for tests; the runtime runs none. */
export const MEANDERAW_DATABASE_MIGRATIONS = [
  Migration1795470728582,
  Migration1796600000000,
] as const;

/** TypeORM CLI data source; reads only `MEANDERAW_POSTGRES_*`, never syncs. */
export const databaseDataSource = createDataSource({
  entities: [...DATABASE_ENTITIES],
  migrations: ["migrations/*.ts"],
  project: DATABASE_PROJECT,
});
