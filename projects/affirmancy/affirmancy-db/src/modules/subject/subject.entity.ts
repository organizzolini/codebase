import { Entity, Index, JoinColumn, ManyToOne, Unique } from "typeorm";

import { SubjectBase } from "./subject-base.entity";

import type { SubjectCategory } from "./subject-category.entity";
import type { Relation } from "typeorm";

/**
 * One subject of any category, so a generation run needs a single subject id.
 * Each category's own table holds the typed columns of its subjects. The
 * slug and the name are unique within a category, and so is the order, checked
 * at commit so a seed can move or swap orders one row at a time.
 */
@Entity({
  comment: "A subject an affirmation can be about",
  name: "subjects",
})
@Index(["category", "slug"], { unique: true })
@Index(["category", "name"], { unique: true })
@Unique("subject_category_order", ["category", "order"], {
  deferrable: "INITIALLY DEFERRED",
})
export class Subject extends SubjectBase {
  @JoinColumn({ name: "category_id" })
  @ManyToOne("SubjectCategory", { nullable: false, onDelete: "RESTRICT" })
  category!: Relation<SubjectCategory>;
}
