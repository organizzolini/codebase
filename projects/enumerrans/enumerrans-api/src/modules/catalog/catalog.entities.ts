import { Field, Int, ObjectType } from "@nestjs/graphql";

import { CatalogAttribute, CatalogLimits } from "@codebase/interface";

import { ViewEntity } from "../requests/modules/views/views.entities";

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

/** What a way to slice the numbers cites; the rest is its attribute. */
@ObjectType("CatalogGroup")
export class CatalogGroupEntity {
  @Field(() => [String], { description: "The OEIS sequences it cites." })
  oeis!: string[];

  @Field(() => String)
  slug!: string;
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

  @Field(() => String)
  slug!: string;
}

/** The number explorer's catalog: everything a query can name. */
@ObjectType("Catalog")
export class CatalogEntity {
  @Field(() => [CatalogAttribute], {
    description: "Every group, field and tag, one per slug.",
  })
  attributes!: CatalogAttribute[];

  @Field(() => [CatalogFieldEntity])
  fields!: CatalogFieldEntity[];

  @Field(() => [CatalogGroupEntity])
  groups!: CatalogGroupEntity[];

  @Field(() => CatalogLimits)
  limits!: CatalogLimits;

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
