import { Field, Float, Int, ObjectType } from "@nestjs/graphql";

import { CatalogAttribute, CatalogLimits } from "./query-outputs.entities";

import type { GraphQLData } from "../graphql-server/graphql-server.types";

// 📤 Outputs

/** An attribute as the strips offer it: a field, or a value of one. */
@ObjectType("Attribute")
export class Attribute extends CatalogAttribute {
  @Field(() => Int, {
    description: "How many items hold it; null when they are not counted.",
    nullable: true,
  })
  count?: null | number | undefined;

  @Field(() => String, { description: "Its lucide icon slug.", nullable: true })
  icon?: null | string | undefined;

  @Field(() => Boolean, {
    description: "Whether menus show it but let nothing pick it.",
  })
  isDisabled!: boolean;

  @Field(() => Boolean, { description: "Whether a filter must keep it." })
  isFilterRequired!: boolean;

  @Field(() => Boolean, { description: "Whether items group by it unpicked." })
  isGroupDefault!: boolean;

  @Field(() => Boolean, { description: "Whether it is selected unpicked." })
  isSelectedDefault!: boolean;

  @Field(() => Boolean, { description: "Whether items sort by it unpicked." })
  isSortedDefault!: boolean;

  @Field(() => String, {
    description: "Where it is explained.",
    nullable: true,
  })
  link?: null | string | undefined;

  @Field(() => String, {
    description: "The slug of the field it is a value of; null for a field.",
    nullable: true,
  })
  parent?: null | string | undefined;

  @Field(() => String, {
    description: "The heading a field is listed under.",
    nullable: true,
  })
  section?: null | string | undefined;

  @Field(() => Float, {
    description: "The number it stands for, if it stands for one.",
    nullable: true,
  })
  value?: null | number | undefined;
}

/** A total a query may ask for over a heading's items. */
@ObjectType("AttributeMetric")
export class AttributeMetric {
  @Field(() => String, { description: "Its lucide icon slug.", nullable: true })
  icon?: null | string | undefined;

  @Field(() => String, { description: "What it is called." })
  name!: string;

  @Field(() => String, { description: "What it means." })
  note!: string;

  @Field(() => String, { description: "The metric's slug." })
  slug!: string;
}

/** Everything a query can name. */
@ObjectType("Attributes")
export class Attributes {
  @Field(() => [Attribute], {
    description: "One per slug, each field then its values, in menu order.",
  })
  attributes!: Attribute[];

  @Field(() => CatalogLimits, {
    description: "The most of each part a query may hold.",
  })
  limits!: GraphQLData<CatalogLimits>;

  @Field(() => [AttributeMetric], {
    description: "The metrics a query may ask for, in menu order.",
  })
  metrics!: AttributeMetric[];
}
