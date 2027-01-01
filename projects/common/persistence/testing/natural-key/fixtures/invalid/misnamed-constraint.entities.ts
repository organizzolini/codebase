import { Column, Entity, Unique } from "typeorm";

import { PostgresqlIdentifiableEntity } from "../../../../src/modules/postgresql/modules/base-entities/base-entities.entities";

// 🧬 Entities

/** A table whose unique constraint carries a name other than its table's natural key. */
@Entity({ name: "misnamed_rows" })
@Unique("misnamed_rows_key", ["code"])
export class NaturalKeyMisnamed extends PostgresqlIdentifiableEntity {
  @Column({ type: "text" })
  code!: string;
}
