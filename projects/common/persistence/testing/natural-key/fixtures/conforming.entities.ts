import { Column, Entity, Unique } from "typeorm";

import { PostgresqlIdentifiableEntity } from "../../../src/modules/postgresql/modules/base-entities/base-entities.entities";

// 🧬 Entities

/** A table whose unique constraint is named after it and covers real properties. */
@Entity({ name: "conforming_rows" })
@Unique("conforming_rows_natural_key", ["code"])
export class NaturalKeyConforming extends PostgresqlIdentifiableEntity {
  @Column({ type: "text" })
  code!: string;
}
