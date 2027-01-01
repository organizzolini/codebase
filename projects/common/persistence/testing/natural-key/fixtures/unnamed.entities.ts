import { Column, Entity, Unique } from "typeorm";

import { PostgresqlIdentifiableEntity } from "../../../src/modules/postgresql/modules/base-entities/base-entities.entities";

// 🧬 Entities

/** A table with no declared name, so its name comes from the naming strategy. */
@Entity()
@Unique("natural_key_rows_natural_key", ["code"])
export class NaturalKeyRow extends PostgresqlIdentifiableEntity {
  @Column({ type: "text" })
  code!: string;
}
