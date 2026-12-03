import { Entity, Index, JoinColumn, ManyToOne, Unique } from "typeorm";

import { SubjectBase } from "../subject-base/subject-base.entity";

import type { SubjectCategory } from "../subject-category/subject-category.entity";
import type { Relation } from "typeorm";

/**
 * One subject of any category, so a run needs one subject id. Slug, name and
 * rank are unique within a category; the rank is checked at commit, so a seed
 * can swap ranks.
 */
@Entity({
  comment: "A subject an affirmation can be about",
  name: "subjects",
})
@Index(["category", "slug"], { unique: true })
@Index(["category", "name"], { unique: true })
@Unique("subject_category_rank", ["category", "rank"], {
  deferrable: "INITIALLY DEFERRED",
})
export class Subject extends SubjectBase {
  @JoinColumn({ name: "category_id" })
  @ManyToOne("SubjectCategory", { nullable: false, onDelete: "RESTRICT" })
  category!: Relation<SubjectCategory>;
}
