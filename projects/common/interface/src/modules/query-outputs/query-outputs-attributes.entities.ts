import {
  Field,
  Float,
  Int,
  ObjectType,
  registerEnumType,
} from "@nestjs/graphql";

import { ConditionOperator } from "../query-inputs/query-inputs.entities";

import { CatalogAttribute, CatalogLimits } from "./query-outputs.entities";

import type { GraphQLData } from "../graphql-server/graphql-server.types";

export {
  expandRootFilters,
  expandRoots,
} from "./query-outputs-attributes.utilities";

// 🧬 Entities

/** The kind of values an attribute holds. */
export const AttributeValueType = {
  CATEGORY: "category",
  DATE: "date",
  DURATION: "duration",
  NUMBER: "number",
  PERIOD: "period",
  TEXT: "text",
} as const;

/** One kind of {@link AttributeValueType}. */
export type AttributeValueType =
  (typeof AttributeValueType)[keyof typeof AttributeValueType];

registerEnumType(AttributeValueType, {
  description: "The kind of values an attribute holds.",
  name: "AttributeValueType",
});

// 📤 Outputs

/** What a required filter starts as. */
@ObjectType("AttributeDefaultFilter")
export class AttributeDefaultFilter {
  @Field(() => ConditionOperator, { description: "How it compares." })
  operator!: ConditionOperator;

  @Field(() => [String], { description: "What it compares with." })
  values!: string[];
}

/** A size to group dates or numbers by. */
@ObjectType("AttributeGroupingStep")
export class AttributeGroupingStep {
  @Field(() => String, { description: "What it is called." })
  name!: string;

  @Field(() => String, { description: "The grouping level it is." })
  slug!: string;
}

/** A link to something above an attribute or a value. */
@ObjectType("AttributeParent")
export class AttributeParent {
  @Field(() => Int, { description: "Its place among that parent's children." })
  order!: number;

  @Field(() => String, { description: "The parent's slug." })
  slug!: string;
}

/** An attribute as the strips offer it: a field, or a value of one. */
@ObjectType("Attribute")
export class Attribute extends CatalogAttribute {
  @Field(() => Int, {
    description: "How many items hold it; null when they are not counted.",
    nullable: true,
  })
  count?: null | number | undefined;

  @Field(() => AttributeDefaultFilter, {
    description: "What a required filter on it starts as.",
    nullable: true,
  })
  defaultFilter?: AttributeDefaultFilter | null | undefined;

  @Field(() => [AttributeGroupingStep], {
    description: "The sizes to group dates or numbers by.",
    nullable: true,
  })
  groupingSteps?: AttributeGroupingStep[] | null | undefined;

  @Field(() => String, { description: "Its lucide icon slug.", nullable: true })
  icon?: null | string | undefined;

  @Field(() => [String], {
    description: "The values that also hold wherever this one does.",
    nullable: true,
  })
  implies?: null | string[] | undefined;

  @Field(() => Boolean, {
    description: "Whether menus show it but let nothing pick it.",
  })
  isDisabled!: boolean;

  @Field(() => Boolean, {
    description: "Whether a filter may name it.",
    nullable: true,
  })
  isFilterable?: boolean | null | undefined;

  @Field(() => Boolean, { description: "Whether a filter must keep it." })
  isFilteringRequired!: boolean;

  @Field(() => Boolean, {
    description: "Whether items may group by it.",
    nullable: true,
  })
  isGroupable?: boolean | null | undefined;

  @Field(() => Boolean, { description: "Whether items group by it unpicked." })
  isGroupingDefault!: boolean;

  @Field(() => Boolean, {
    description: "Whether a grouping must keep it.",
    nullable: true,
  })
  isGroupingRequired?: boolean | null | undefined;

  @Field(() => Boolean, {
    description: "Whether one item may hold several of its values.",
    nullable: true,
  })
  isMultivalued?: boolean | null | undefined;

  @Field(() => Boolean, {
    description: "Whether it may be selected.",
    nullable: true,
  })
  isSelectable?: boolean | null | undefined;

  @Field(() => Boolean, { description: "Whether it is selected unpicked." })
  isSelectingDefault!: boolean;

  @Field(() => Boolean, {
    description: "Whether items may sort by it.",
    nullable: true,
  })
  isSortable?: boolean | null | undefined;

  @Field(() => Boolean, { description: "Whether items sort by it unpicked." })
  isSortingDefault!: boolean;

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

  @Field(() => [AttributeParent], {
    description: "What it is directly under; a root has none.",
    nullable: true,
  })
  parents?: AttributeParent[] | null | undefined;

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

  @Field(() => AttributeValueType, {
    description: "The kind of values it holds.",
    nullable: true,
  })
  valueType?: AttributeValueType | null | undefined;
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
