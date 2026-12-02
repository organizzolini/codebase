import { Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { SubjectBase } from "./subject-base.entity";

import type { SubjectCategory } from "./subject-category.entity";
import type { Relation } from "typeorm";

/**
 * One subject of any category, so a generation run needs a single subject id.
 * Each category's own table holds the typed columns of its subjects.
 */
@Entity({
  comment: "A subject an affirmation can be about",
  name: "subjects",
})
@Index(["category", "slug"], { unique: true })
@Index(["category", "order"], { unique: true })
export class Subject extends SubjectBase {
  @JoinColumn({ name: "category_id" })
  @ManyToOne("SubjectCategory", { nullable: false, onDelete: "RESTRICT" })
  category!: Relation<SubjectCategory>;
}
