import { Column, Entity, Unique } from "typeorm";

import { PostgresqlIdentifiableEntity } from "../../../src/modules/postgresql/modules/base-entities/base-entities.entities";

// 🧬 Entities

/** A table whose natural key names its columns through a function, which is checked by name only. */
@Entity({ name: "function_columns_rows" })
@Unique(
  "function_columns_rows_natural_key",
  (row: NaturalKeyFunctionColumns) => [row.code],
)
export class NaturalKeyFunctionColumns extends PostgresqlIdentifiableEntity {
  @Column({ type: "text" })
  code!: string;
}
