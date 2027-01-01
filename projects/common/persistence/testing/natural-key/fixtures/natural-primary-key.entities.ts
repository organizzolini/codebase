import { Entity, PrimaryColumn } from "typeorm";

// 🧬 Entities

/** An entity keyed by a natural primary key, outside PostgresqlIdentifiableEntity, so exempt. */
@Entity({ name: "natural_primary_key_rows" })
export class NaturalKeyPrimary {
  @PrimaryColumn({ type: "text" })
  code!: string;
}
