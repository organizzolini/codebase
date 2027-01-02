import { Column, Entity, Index, JoinTable, ManyToMany, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { BIGINT_NUMBER_TRANSFORMER } from "../../database.constants";

import type { Attribute } from "../attribute/attribute.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One row of the `meanders` table: a single meander addressed by its Code.
 * `lattice`, `rows`, and `columns` sit beside it for filtering, and
 * `isHardcoded` records whether it came from the historical corpus. Its
 * attributes are linked through `meander_attributes`.
 */
@Entity({ comment: "One meander, addressed by its Code", name: "meanders" })
@Index(["rows", "columns", "code"])
@Index(["rows", "code"])
@Unique("meanders_natural_key", ["code"])
export class Meander extends PostgresqlUpdatableEntity {
  /** The attribute values it holds. */
  @JoinTable({
    inverseJoinColumn: { name: "attribute_id" },
    joinColumn: { name: "meander_id" },
    name: "meander_attributes",
  })
  @ManyToMany("Attribute", "meanders")
  attributes?: Relation<Attribute[]>;

  @Column({ type: "text" })
  code!: string;

  @Column({ transformer: BIGINT_NUMBER_TRANSFORMER, type: "bigint" })
  columns!: number;

  @Column({ type: "boolean" })
  isHardcoded!: boolean;

  @Column({ type: "text" })
  lattice!: string;

  @Column({
    default: 1,
    transformer: BIGINT_NUMBER_TRANSFORMER,
    type: "bigint",
  })
  repeats!: number;

  @Column({ transformer: BIGINT_NUMBER_TRANSFORMER, type: "bigint" })
  rows!: number;

  /** Sorted Codes of this class's other members; empty when none. */
  @Column({ default: "", type: "simple-array" })
  symmetricalCodes!: string[];
}
