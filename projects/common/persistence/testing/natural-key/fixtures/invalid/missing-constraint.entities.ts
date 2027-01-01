import { Column, Entity } from "typeorm";

import { PostgresqlIdentifiableEntity } from "../../../../src/modules/postgresql/modules/base-entities/base-entities.entities";

// 🧬 Entities

/** A table with no unique constraint at all. */
@Entity({ name: "missing_rows" })
export class NaturalKeyMissing extends PostgresqlIdentifiableEntity {
  @Column({ type: "text" })
  code!: string;
}
