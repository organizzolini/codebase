import { Field, ObjectType } from "@nestjs/graphql";

import { CatalogAttribute, CatalogLimits } from "@codebase/interface";

// 🧬 Entities

/** A named choice: an attribute's option, or a sort. */
@ObjectType("DictionaryOption")
export class DictionaryOptionEntity {
  @Field(() => String)
  name!: string;

  @Field(() => String, { nullable: true })
  note?: null | string;

  @Field(() => String)
  slug!: string;
}

/** The shared catalog attribute, with its options. */
@ObjectType("DictionaryAttribute")
export class DictionaryAttributeEntity extends CatalogAttribute {
  @Field(() => [DictionaryOptionEntity], {
    description: "Its options; empty when it has no fixed set.",
  })
  options!: DictionaryOptionEntity[];
}

/** Everything the dictionary query can name. */
@ObjectType("DictionaryCatalog")
export class DictionaryCatalogEntity {
  @Field(() => [DictionaryAttributeEntity])
  attributes!: DictionaryAttributeEntity[];

  @Field(() => CatalogLimits)
  limits!: CatalogLimits;

  @Field(() => [DictionaryOptionEntity], {
    description: "The sorts, the default first.",
  })
  sorts!: DictionaryOptionEntity[];
}
