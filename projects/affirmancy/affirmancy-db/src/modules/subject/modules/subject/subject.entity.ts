import { Entity, Index, JoinColumn, ManyToOne, Unique } from "typeorm";

import { SubjectBase } from "../subject-base/subject-base.entity";

import type { SubjectCategory } from "../subject-category/subject-category.entity";
import type { Relation } from "typeorm";

/**
 * One subject of any category, so a run needs one subject id. Slug, name and
 * order are unique within a category; the order is checked at commit, so a seed
 * can swap orders.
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
