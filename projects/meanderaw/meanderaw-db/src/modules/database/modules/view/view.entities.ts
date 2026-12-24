import { Column, Entity, PrimaryColumn } from "typeorm";

// 🧬 Entities

/** One row of the `views` table: a saved query the site offers, such as a named pattern. */
@Entity({ name: "views" })
export class View {
  /** What it is called. */
  @Column("text")
  name!: string;

  /** What it shows, in a sentence. */
  @Column("text")
  note!: string;

  /** The query it applies. */
  @Column("jsonb")
  query!: Record<string, unknown>;

  /** Its place, lowest first. */
  @Column("smallint", { default: 0 })
  rank!: number;

  /** Its machine-readable name. */
  @PrimaryColumn({ type: "text" })
  slug!: string;
}
