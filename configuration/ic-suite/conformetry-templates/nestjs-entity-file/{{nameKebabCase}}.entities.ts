{{#project}}
import { Column, Entity, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";
{{/project}}
{{^project}}
import { Entity{{^naturalPrimaryKey}}, Unique{{/naturalPrimaryKey}} } from "typeorm";
{{/project}}

// 🧬 Entities

/**
 * TODO: Document the {{namePascalCase}} entity.
 */
@Entity({ comment: "{{tableComment}}", name: "{{tableName}}" })
{{^naturalPrimaryKey}}
@Unique("{{tableName}}_natural_key", [{{#project}}"name"{{/project}}])
{{/naturalPrimaryKey}}
{{#project}}
export class {{namePascalCase}} extends PostgresqlUpdatableEntity {
  /** TODO: Document the column. */
  @Column("text", { comment: "TODO: Describe the column" })
  name!: string;
}
{{/project}}
{{^project}}
export class {{namePascalCase}} {}
{{/project}}
