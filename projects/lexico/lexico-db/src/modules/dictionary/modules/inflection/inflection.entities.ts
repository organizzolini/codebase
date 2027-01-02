import {
  BaseEntity,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryColumn,
  TableInheritance,
  Unique,
} from "typeorm";

import type { Lexeme } from "../lexeme/lexeme.entities";

// 🧬 Entities

/**
 * Base single-table-inheritance entity for inflection metadata. Its natural key is its lexeme, whose own one-to-one constraint the key replaces in the database.
 */
@Entity({
  comment:
    "Abstract base table for grammatical inflection metadata using single-table inheritance",
  name: "inflections",
})
@TableInheritance({ column: { name: "type", type: "text" } })
@Unique("inflections_natural_key", ["lexeme"])
export class Inflection extends BaseEntity {
  @PrimaryColumn({
    comment:
      "Primary key, a uuidv7 the database assigns on insert; discriminator column 'type' selects the child entity",
    default: () => "uuidv7()",
    type: "uuid",
  })
  id!: string;

  /** The lexeme this inflection metadata belongs to. */
  @JoinColumn()
  @OneToOne("Lexeme", "inflection", {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  lexeme!: Lexeme;
}
