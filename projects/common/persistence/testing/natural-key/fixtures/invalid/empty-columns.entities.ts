import { Column, Entity, Unique } from "typeorm";

import { PostgresqlIdentifiableEntity } from "../../../../src/modules/postgresql/modules/base-entities/base-entities.entities";

// 🧬 Entities

/** A table whose natural key is named but covers no columns at all. */
@Entity({ name: "empty_columns_rows" })
@Unique("empty_columns_rows_natural_key", [])
export class NaturalKeyEmptyColumns extends PostgresqlIdentifiableEntity {
  @Column({ type: "text" })
  code!: string;
}
