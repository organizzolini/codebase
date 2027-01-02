{{#project}}
import { Column, Entity, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

{{/project}}
// 🧬 Entities
{{#project}}

/**
 * TODO: Document the {{namePascalCase}} entity.
 */
@Entity({ comment: "{{tableComment}}", name: "{{tableName}}" })
@Unique("{{tableName}}_natural_key", ["name"])
export class {{namePascalCase}} extends PostgresqlUpdatableEntity {
  /** TODO: Document the column. */
  @Column("text", { comment: "TODO: Describe the column" })
  name!: string;
}
{{/project}}
