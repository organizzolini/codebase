import { Column } from "typeorm";

import { PostgresqlIdentifiableEntity } from "../../../../src/modules/postgresql/modules/base-entities/base-entities.entities";

// 🧬 Entities

/** An abstract base whose columns a concrete subclass inherits. */
export abstract class NaturalKeyAbstractBase extends PostgresqlIdentifiableEntity {
  @Column({ type: "text" })
  code!: string;
}
