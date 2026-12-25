import { Field, Int, ObjectType } from "@nestjs/graphql";

import { CatalogAttribute, CatalogLimits } from "@codebase/interface";
import {
  Attribute,
  AttributeMetric,
  Attributes,
} from "@codebase/interface/attributes";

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

/** A node of the tag graph: a property, or a branch of them. */
@ObjectType("CatalogTag")
export class CatalogTagEntity {
  @Field(() => Boolean, {
    description: "Whether menus show it but let nothing pick it.",
  })
  isDisabled!: boolean;

  @Field(() => Boolean)
  isFilterable!: boolean;

  @Field(() => Boolean, { description: "Whether it groups by its children." })
  isGroupable!: boolean;

  @Field(() => Boolean, { description: "Whether it is a column." })
  isSelectable!: boolean;

  @Field(() => Boolean, { description: "Whether its children are ordered." })
  isSortable!: boolean;

  @Field(() => String)
  name!: string;

  @Field(() => String)
  note!: string;

  @Field(() => [String], { description: "The OEIS sequences it cites." })
  oeis!: string[];

  @Field(() => [String], { description: "The slugs of the tags it is under." })
  parents!: string[];

  @Field(() => String)
  slug!: string;
}

/** The number explorer's catalog: everything a query can name. */
@ObjectType("Catalog")
export class CatalogEntity {
  @Field(() => [CatalogAttribute], {
    description: "Every tag, bucket set and field, one per slug.",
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

/** One value of a bucket set that holds numbers. */
@ObjectType("EnumerransBucket")
export class EnumerransBucketEntity {
  @Field(() => String)
  name!: string;

  @Field(() => String, { description: "The slug a filter picks it by." })
  slug!: string;
}

/** An attribute, with its place in the tag graph and what it cites. */
@ObjectType("EnumerransAttribute")
export class EnumerransAttributeEntity extends Attribute {
  @Field(() => [EnumerransBucketEntity], {
    description:
      "A bucket set's values that hold numbers, in order; null for a tag or a field.",
    nullable: true,
  })
  buckets?: EnumerransBucketEntity[] | null;

  @Field(() => [String], {
    description: "The slugs of the other tags it is under, beside `parent`.",
  })
  furtherParents!: string[];

  @Field(() => Boolean, { description: "Whether a filter may pick the tag." })
  isFilterable!: boolean;

  @Field(() => Boolean, {
    description: "Whether it is a tag, not a bucket set or a field.",
  })
  isTag!: boolean;

  @Field(() => [String], { description: "The OEIS sequences it cites." })
  oeis!: string[];
}

/** A metric, with its unit and menu rank. */
@ObjectType("EnumerransMetric")
export class EnumerransMetricEntity extends AttributeMetric {
  @Field(() => Int)
  rank!: number;

  @Field(() => String)
  unit!: string;
}

/** Everything a query can name, with its measures, sequences and views. */
@ObjectType("EnumerransAttributes")
export class EnumerransAttributesEntity extends Attributes {
  @Field(() => [EnumerransAttributeEntity], {
    description: "Every tag by rank, then the bucket sets and the fields.",
  })
  override attributes: EnumerransAttributeEntity[] = [];

  @Field(() => [CatalogMeasureEntity])
  measures!: CatalogMeasureEntity[];

  @Field(() => [EnumerransMetricEntity], {
    description: "The metrics a query may ask for, in menu order.",
  })
  override metrics: EnumerransMetricEntity[] = [];

  @Field(() => [CatalogOeisEntity])
  oeis!: CatalogOeisEntity[];

  @Field(() => [ViewEntity])
  views!: ViewEntity[];
}
