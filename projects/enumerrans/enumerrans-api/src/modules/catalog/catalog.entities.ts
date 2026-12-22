import { Field, Float, Int, ObjectType } from "@nestjs/graphql";

import { ViewEntity } from "../views/views.entities";

// 🧬 Entities

/** A value of each number, kept in a column. */
@ObjectType("CatalogField")
export class CatalogFieldEntity {
  @Field(() => String)
  name!: string;

  @Field(() => String)
  note!: string;

  @Field(() => [String], { description: "The OEIS sequences it cites." })
  oeis!: string[];

  @Field(() => String)
  slug!: string;
}

/** A way to slice the numbers. Its filters are listed by the level query, with counts. */
@ObjectType("CatalogGroup")
export class CatalogGroupEntity {
  @Field(() => String, { nullable: true })
  field?: null | string;

  @Field(() => Boolean)
  isFilterable!: boolean;

  @Field(() => Boolean)
  isGroupable!: boolean;

  @Field(() => Boolean)
  isSelectable!: boolean;

  @Field(() => Boolean)
  isSortable!: boolean;

  @Field(() => String, {
    description:
      "How it slices: tag, field-value, field-range or number-range.",
  })
  kind!: string;

  @Field(() => String)
  name!: string;

  @Field(() => String)
  note!: string;

  @Field(() => [String], { description: "The OEIS sequences it cites." })
  oeis!: string[];

  @Field(() => Int)
  rank!: number;

  @Field(() => String)
  slug!: string;

  @Field(() => Float, {
    description: "The bucket size of a range group.",
    nullable: true,
  })
  width?: null | number;
}

/** The most of each part a query may hold. */
@ObjectType("CatalogLimits")
export class CatalogLimitsEntity {
  @Field(() => Int, { description: "Nodes of a filter tree, its root one." })
  filterNodes!: number;

  @Field(() => Int, { description: "Filters narrowing a grouping." })
  groupingFilters!: number;
}

/** A total over a set of numbers. */
@ObjectType("CatalogMeasure")
export class CatalogMeasureEntity {
  @Field(() => String)
  icon!: string;

  @Field(() => String)
  name!: string;

  @Field(() => String)
  note!: string;

  @Field(() => Int)
  rank!: number;

  @Field(() => String)
  slug!: string;

  @Field(() => String)
  unit!: string;
}

/** A number the interface shows, a formula over measures. */
@ObjectType("CatalogMetric")
export class CatalogMetricEntity {
  @Field(() => String)
  icon!: string;

  @Field(() => String)
  name!: string;

  @Field(() => String)
  note!: string;

  @Field(() => Int)
  rank!: number;

  @Field(() => String)
  slug!: string;

  @Field(() => String)
  unit!: string;
}

/** An OEIS sequence a tag, group or field cites. */
@ObjectType("CatalogOeis")
export class CatalogOeisEntity {
  @Field(() => String, { description: "Its A-number." })
  id!: string;

  @Field(() => String)
  name!: string;

  @Field(() => String)
  note!: string;

  @Field(() => Int)
  rank!: number;
}

/** A property a number has or lacks. */
@ObjectType("CatalogTag")
export class CatalogTagEntity {
  @Field(() => String)
  name!: string;

  @Field(() => String)
  note!: string;

  @Field(() => [String], { description: "The OEIS sequences it cites." })
  oeis!: string[];

  @Field(() => [String], { description: "The tags it sits under." })
  parents!: string[];

  @Field(() => Int)
  rank!: number;

  @Field(() => String)
  slug!: string;
}

/** The number explorer's catalog: everything a query can name. */
@ObjectType("Catalog")
export class CatalogEntity {
  @Field(() => [CatalogFieldEntity])
  fields!: CatalogFieldEntity[];

  @Field(() => [CatalogGroupEntity])
  groups!: CatalogGroupEntity[];

  @Field(() => CatalogLimitsEntity)
  limits!: CatalogLimitsEntity;

  @Field(() => [CatalogMeasureEntity])
  measures!: CatalogMeasureEntity[];

  @Field(() => [CatalogMetricEntity])
  metrics!: CatalogMetricEntity[];

  @Field(() => [CatalogOeisEntity])
  oeis!: CatalogOeisEntity[];

  @Field(() => [CatalogTagEntity])
  tags!: CatalogTagEntity[];

  @Field(() => [ViewEntity])
  views!: ViewEntity[];
}
