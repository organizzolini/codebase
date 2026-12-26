import { Field, ObjectType } from "@nestjs/graphql";

import { ConditionOperator } from "@codebase/interface";
import { Attribute, Attributes } from "@codebase/interface/attributes";

// 🧬 Entities

/** A root, an attribute or a value, as a dictionary query names it. */
@ObjectType("DictionaryAttribute")
export class DictionaryAttributeEntity extends Attribute {
  @Field(() => ConditionOperator, {
    description: "How the search box looks in it; null when it does not.",
    nullable: true,
  })
  searchOperator?: ConditionOperator | null | undefined;
}

/** Everything a dictionary query can name. */
@ObjectType("DictionaryAttributes")
export class DictionaryAttributesEntity extends Attributes {
  @Field(() => [DictionaryAttributeEntity], {
    description: "Every root, then every attribute, then every value.",
  })
  override attributes: DictionaryAttributeEntity[] = [];
}
