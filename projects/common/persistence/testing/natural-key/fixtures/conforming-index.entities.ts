import { Column, Entity, Index } from "typeorm";

import { PostgresqlIdentifiableEntity } from "../../../src/modules/postgresql/modules/base-entities/base-entities.entities";

// 🧬 Entities

/** A table whose natural key is a unique index named after it, rather than a constraint. */
@Entity({ name: "conforming_index_rows" })
@Index("conforming_index_rows_natural_key", ["code"], { unique: true })
export class NaturalKeyConformingIndex extends PostgresqlIdentifiableEntity {
  @Column({ type: "text" })
  code!: string;
}
