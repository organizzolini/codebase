import { Column, Entity } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

/** A model that answered a call, so a call can name it without repeating its id. */
@Entity({
  comment: "A language model that answered a call",
  name: "models",
})
export class Model extends PostgresqlUpdatableEntity {
  @Column("varchar", {
    comment: "The model id as OpenRouter names it (e.g. 'openai/gpt-5')",
    length: 128,
    unique: true,
  })
  name!: string;
}
