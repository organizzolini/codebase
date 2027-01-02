import { Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import type { Element } from "../../element.entities";
import type { ElementOperator } from "../element-operator/element-operator.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** What a compound element is made of: two primary elements and an operator. */
@Entity({
  comment:
    "The two primary elements and the operator a compound element is made of",
  name: "element_compositions",
})
@Unique("element_compositions_natural_key", ["element"])
export class ElementComposition extends PostgresqlUpdatableEntity {
  @JoinColumn({ name: "element_id" })
  @ManyToOne("Element", { nullable: false, onDelete: "CASCADE" })
  element!: Relation<Element>;

  @JoinColumn({ name: "first_element_id" })
  @ManyToOne("Element", { nullable: false, onDelete: "RESTRICT" })
  firstElement!: Relation<Element>;

  @JoinColumn({ name: "operator_id" })
  @ManyToOne("ElementOperator", { nullable: false, onDelete: "RESTRICT" })
  operator!: Relation<ElementOperator>;

  @JoinColumn({ name: "second_element_id" })
  @ManyToOne("Element", { nullable: false, onDelete: "RESTRICT" })
  secondElement!: Relation<Element>;
}
