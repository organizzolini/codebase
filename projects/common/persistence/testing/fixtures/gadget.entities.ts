import { Column, Entity } from "typeorm";

import { PostgresqlIdentifiableEntity } from "../../src/modules/postgresql/modules/base-entities/base-entities.entities";

// 🧬 Entities

/**
 * A table no migration creates, with one generated column: what the
 * integration suite has `migration:generate`'s schema builder plan, to see
 * where TypeORM records the column's expression.
 */
@Entity({ name: "gadgets" })
export class Gadget extends PostgresqlIdentifiableEntity {
  @Column({ type: "text" })
  displayName!: string;

  @Column({
    asExpression: "lower(display_name)",
    generatedType: "STORED",
    nullable: true,
    type: "text",
  })
  searchName!: string;
}
