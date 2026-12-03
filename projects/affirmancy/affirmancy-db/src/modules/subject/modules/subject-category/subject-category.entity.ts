import { Column, Entity } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

/** A kind of subject, such as a tarot card or a rune. */
@Entity({
  comment: "A category of subjects",
  name: "subject_categories",
})
export class SubjectCategory extends PostgresqlUpdatableEntity {
  @Column("varchar", {
    comment: "The category's display name, in Title Case (e.g. 'Tarot Card')",
    length: 64,
    unique: true,
  })
  name!: string;

  @Column("varchar", {
    comment: "The category's identifier, lower kebab case (e.g. 'tarot-card')",
    length: 64,
    unique: true,
  })
  slug!: string;
}
