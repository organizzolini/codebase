// 🏷️ Types

import type { UniqueMetadataArgs } from "typeorm/metadata-args/UniqueMetadataArgs.js";

/** A unique constraint or unique index as TypeORM records it. */
export type NaturalKeyConstraint = Pick<UniqueMetadataArgs, "columns" | "name">;

/** A class an entity is declared as, abstract or not. */
export type NaturalKeyEntity = abstract new (...args: never[]) => unknown;
