// 🧬 Entities

import { Check, Column } from "typeorm";

import {
  DEFAULT_EMOJI_LENGTH,
  DEFAULT_TEXT_LENGTH,
  EMOJI_CHECK_EXPRESSION,
  EMOJI_CHECK_NAME,
  SLUG_CHECK_EXPRESSION,
  SLUG_CHECK_NAME,
  SYMBOL_CHECK_EXPRESSION,
  SYMBOL_CHECK_NAME,
} from "./shared-columns.constants";

import type {
  AbstractConstructor,
  DescribableColumns,
  DescribableOptions,
  EmotableColumns,
  EmotableOptions,
  InstanceOf,
  LengthOptions,
  NameableColumns,
  SluggableColumns,
  SluggableOptions,
  SortableColumns,
  SymbolizableColumns,
} from "./shared-columns.types";
import type { ValueTransformer } from "typeorm";

/** Reads bigint columns as numbers; Postgres sends them as strings. */
const RANK_NUMBER_TRANSFORMER = {
  from: (value: null | number | string): null | number =>
    value === null ? null : Number(value),
  to: (value: unknown): unknown => value,
} satisfies ValueTransformer;

/**
 * Adds a `note`: a short text saying what the row is or stands for. It is
 * nullable unless `required` is true.
 */
export function Describable<
  Parent extends AbstractConstructor,
  Required extends boolean = false,
>(
  Parent: Parent,
  options?: DescribableOptions<Required>,
): AbstractConstructor<DescribableColumns<Required> & InstanceOf<Parent>>;
export function Describable(
  Parent: AbstractConstructor,
  { required }: DescribableOptions<boolean> = {},
): AbstractConstructor<DescribableColumns<boolean>> {
  /** The `note` column, added to the parent. */
  abstract class DescribableEntity extends Parent {
    /** A short note on what the row is or stands for. */
    @Column("text", {
      comment: "A short note on what the row is or stands for",
      nullable: required !== true,
    })
    note!: null | string;
  }

  return DescribableEntity;
}

/**
 * Adds an `emoji`, checked to hold only emoji characters, with any variation
 * selector kept. It is nullable unless `required` is true.
 */
export function Emotable<
  Parent extends AbstractConstructor,
  Required extends boolean = false,
>(
  Parent: Parent,
  options?: EmotableOptions<Required>,
): AbstractConstructor<EmotableColumns<Required> & InstanceOf<Parent>>;
export function Emotable(
  Parent: AbstractConstructor,
  { length = DEFAULT_EMOJI_LENGTH, required }: EmotableOptions<boolean> = {},
): AbstractConstructor<EmotableColumns<boolean>> {
  /** The `emoji` column and its check, added to the parent. */
  @Check(EMOJI_CHECK_NAME, EMOJI_CHECK_EXPRESSION)
  abstract class EmotableEntity extends Parent {
    /** The emoji, nullable unless the column is required. */
    @Column("varchar", {
      comment: "The emoji, with any variation selector kept",
      length,
      nullable: required !== true,
    })
    emoji!: null | string;
  }

  return EmotableEntity;
}

/** Adds a unique `name`: the row's display name, in Title Case. */
export function Nameable<Parent extends AbstractConstructor>(
  Parent: Parent,
  options?: LengthOptions,
): AbstractConstructor<InstanceOf<Parent> & NameableColumns>;
export function Nameable(
  Parent: AbstractConstructor,
  { length = DEFAULT_TEXT_LENGTH }: LengthOptions = {},
): AbstractConstructor<NameableColumns> {
  /** The `name` column, added to the parent. */
  abstract class NameableEntity extends Parent {
    /** The row's unique display name. */
    @Column("varchar", {
      comment: "The display name, in Title Case",
      length,
      unique: true,
    })
    name!: string;
  }

  return NameableEntity;
}

/** Adds a `slug`: a lower kebab case identifier, unique unless `unique` is false, for an entity whose own key covers it. */
export function Sluggable<Parent extends AbstractConstructor>(
  Parent: Parent,
  options?: SluggableOptions,
): AbstractConstructor<InstanceOf<Parent> & SluggableColumns>;
export function Sluggable(
  Parent: AbstractConstructor,
  { length = DEFAULT_TEXT_LENGTH, unique = true }: SluggableOptions = {},
): AbstractConstructor<SluggableColumns> {
  /** The `slug` column and its check, added to the parent. */
  @Check(SLUG_CHECK_NAME, SLUG_CHECK_EXPRESSION)
  abstract class SluggableEntity extends Parent {
    /** The row's kebab case identifier. */
    @Column("varchar", {
      comment: "The identifier, lower kebab case",
      length,
      unique,
    })
    slug!: string;
  }

  return SluggableEntity;
}

/** Adds a `rank`: the row's place among the rows of its table, read as a number. */
export function Sortable<Parent extends AbstractConstructor>(
  Parent: Parent,
): AbstractConstructor<InstanceOf<Parent> & SortableColumns>;
export function Sortable(
  Parent: AbstractConstructor,
): AbstractConstructor<SortableColumns> {
  /** The `rank` column, added to the parent. */
  abstract class SortableEntity extends Parent {
    /** The row's place among its table's rows. */
    @Column("bigint", {
      comment: "The rank among the rows of its table",
      transformer: RANK_NUMBER_TRANSFORMER,
    })
    rank!: number;
  }

  return SortableEntity;
}

/** Adds a nullable `symbol`, a text glyph kept as given. A check rejects white space, U+FE0F and emoji. */
export function Symbolizable<Parent extends AbstractConstructor>(
  Parent: Parent,
): AbstractConstructor<InstanceOf<Parent> & SymbolizableColumns>;
export function Symbolizable(
  Parent: AbstractConstructor,
): AbstractConstructor<SymbolizableColumns> {
  /** The `symbol` column and its check, added to the parent. */
  @Check(SYMBOL_CHECK_NAME, SYMBOL_CHECK_EXPRESSION)
  abstract class SymbolizableEntity extends Parent {
    /** The row's text glyph, or null. */
    @Column("varchar", {
      comment:
        "The typographic symbol or glyph, with any variation selector kept",
      length: 32,
      nullable: true,
    })
    symbol!: null | string;
  }

  return SymbolizableEntity;
}
