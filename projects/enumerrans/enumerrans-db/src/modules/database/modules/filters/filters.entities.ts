import { Check, Column, Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { Group, Tag } from "../catalog/catalog.entities";

import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One row of `filters`: one value of a group, and the numbers it selects.
 *
 * It pins a `tag_id`, a `value` or a `[start, end)` range. Its natural key treats nulls as equal (`NULLS NOT DISTINCT`), which only the migration writes.
 */
@Check(
  "filters_pin",
  `("tag_id" IS NOT NULL AND "value" IS NULL AND "start" IS NULL) OR ("tag_id" IS NULL AND "value" IS NOT NULL AND "start" IS NULL) OR ("tag_id" IS NULL AND "value" IS NULL AND "start" IS NOT NULL)`,
)
@Entity()
// The migration adds NULLS NOT DISTINCT, which TypeORM's `@Index` cannot declare and its schema builder cannot see.
@Index("filters_natural_key", ["groupId", "tagId", "value", "start"], {
  unique: true,
})
@Index("filters_group_slug", ["groupId", "slug"], { unique: true })
export class Filter extends PostgresqlUpdatableEntity {
  /** How many numbers the bitmap holds. */
  @Column("bigint")
  count!: string;

  /** The exclusive end of a range filter. */
  @Column("double precision", { nullable: true })
  end?: null | number;

  @JoinColumn({ name: "group_id" })
  @ManyToOne(() => Group, { onDelete: "CASCADE" })
  group?: Relation<Group>;

  /** The group it is a value of. */
  @Column("uuid")
  groupId!: string;

  /** Whether it heads its group's level; a nested tag's filter only selects. */
  @Column("boolean", { default: true })
  isHeading!: boolean;

  /** pg's text form; combine it only through rb_* SQL, never parse. */
  @Column("roaringbitmap")
  numbers!: string;

  /** Its key within its group, such as `1-5`, `6` or `abundant`. */
  @Column("text")
  slug!: string;

  /** The inclusive start of a range filter. */
  @Column("double precision", { nullable: true })
  start?: null | number;

  @JoinColumn({ name: "tag_id" })
  @ManyToOne(() => Tag, { nullable: true, onDelete: "CASCADE" })
  tag?: null | Relation<Tag>;

  /** The tag a tag filter pins. */
  @Column("uuid", { nullable: true })
  tagId?: null | string;

  /** The value a value filter pins. */
  @Column("double precision", { nullable: true })
  value?: null | number;
}
