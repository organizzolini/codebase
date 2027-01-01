import { Column, Entity, Unique } from "typeorm";

import { PostgresqlIdentifiableEntity } from "../../../../src/modules/postgresql/modules/base-entities/base-entities.entities";

// 🧬 Entities

/** A table whose correctly named natural key covers a column the entity lacks. */
@Entity({ name: "unknown_column_rows" })
@Unique("unknown_column_rows_natural_key", ["absent"])
export class NaturalKeyUnknownColumn extends PostgresqlIdentifiableEntity {
  @Column({ type: "text" })
  code!: string;
}
