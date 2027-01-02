import "reflect-metadata";

import { createDataSource } from "@codebase/persistence";

import { Migration1795470728582 } from "../../../migrations/1795470728582-migration";
import { Migration1796600000000 } from "../../../migrations/1796600000000-migration";
import { Migration1798093295626 } from "../../../migrations/1798093295626-migration";
import { Migration1798163924360 } from "../../../migrations/1798163924360-migration";
import { Migration1798219404736 } from "../../../migrations/1798219404736-migration";
import { Migration1798222631561 } from "../../../migrations/1798222631561-migration";
import { Migration1798857356684 } from "../../../migrations/1798857356684-migration";

import { DATABASE_PROJECT } from "./database.constants";
import { AttributeExpression } from "./modules/attribute/attribute-expression.entities";
import { Attribute } from "./modules/attribute/attribute.entities";
import { Meander } from "./modules/meander/meander.entities";

// 🔐 Private Constants

// 🔑 Public Constants

/** Tables shared by every meanderaw-schema app. */
export const DATABASE_ENTITIES = [
  Attribute,
  AttributeExpression,
  Meander,
] as const;

/** All migrations in order, which `DatabaseModule` applies at start. */
export const MEANDERAW_DATABASE_MIGRATIONS = [
  Migration1795470728582,
  Migration1796600000000,
  Migration1798093295626,
  Migration1798163924360,
  Migration1798219404736,
  Migration1798222631561,
  Migration1798857356684,
] as const;

/** TypeORM CLI data source; reads only `MEANDERAW_POSTGRES_*`, never syncs. */
export const databaseDataSource = createDataSource({
  entities: [...DATABASE_ENTITIES],
  migrations: ["migrations/*.ts"],
  project: DATABASE_PROJECT,
});
