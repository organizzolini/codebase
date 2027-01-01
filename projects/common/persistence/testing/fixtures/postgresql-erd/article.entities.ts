import { Entity, JoinTable, ManyToMany } from "typeorm";

import { PostgresqlIdentifiableEntity } from "../../../src/modules/postgresql/modules/base-entities/base-entities.entities";

import { ErdCategory } from "./category.entities";

// 🧬 Entities

/** An article in many categories, whose `erd_articles_categories` join table TypeORM generates. */
@Entity({ name: "erd_articles" })
export class ErdArticle extends PostgresqlIdentifiableEntity {
  @JoinTable()
  @ManyToMany(() => ErdCategory)
  categories?: ErdCategory[];
}
