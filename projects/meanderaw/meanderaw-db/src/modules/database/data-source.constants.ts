import "reflect-metadata";

import { createDataSource } from "@codebase/persistence";

import { Migration1795470728582 } from "../../../migrations/1795470728582-migration";
import { Migration1796600000000 } from "../../../migrations/1796600000000-migration";
import { Migration1798093295626 } from "../../../migrations/1798093295626-migration";

import { DATABASE_PROJECT } from "./database.constants";
import { Characteristic } from "./modules/characteristic/characteristic.entities";
import { MeanderCharacteristic } from "./modules/characteristic/meander-characteristic.entities";
import { Meander } from "./modules/meander/meander.entities";
import {
  AggregateMarker,
  CharacteristicPairCount,
  CharacteristicShapeCount,
  CharacteristicValueCount,
  ShapeCount,
} from "./modules/meanderaw-database-aggregates/meanderaw-database-aggregates.entities";
import { MeanderTag, Tag, TagTree } from "./modules/tag/tag.entities";
import { View } from "./modules/view/view.entities";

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
  MeanderTag,
  ShapeCount,
  Tag,
  TagTree,
  View,
] as const;

/** All migrations in order, which `DatabaseModule` applies at start. */
export const MEANDERAW_DATABASE_MIGRATIONS = [
  Migration1795470728582,
  Migration1796600000000,
  Migration1798093295626,
] as const;

/** TypeORM CLI data source; reads only `MEANDERAW_POSTGRES_*`, never syncs. */
export const databaseDataSource = createDataSource({
  entities: [...DATABASE_ENTITIES],
  migrations: ["migrations/*.ts"],
  project: DATABASE_PROJECT,
});
