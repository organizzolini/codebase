import { Column, Entity, Index } from "typeorm";

import { PostgresqlIdentifiableEntity } from "../../../../src/modules/postgresql/modules/base-entities/base-entities.entities";

// 🧬 Entities

/** A table whose unique index names a column the entity lacks. */
@Entity({ name: "index_unknown_rows" })
@Index("index_unknown_rows_natural_key", ["absent"], { unique: true })
export class NaturalKeyIndexUnknownColumn extends PostgresqlIdentifiableEntity {
  @Column({ type: "text" })
  code!: string;
}
