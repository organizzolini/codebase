import { Check, Column } from "typeorm";

import {
  DEFAULT_TEXT_LENGTH,
  SLUG_CHECK_EXPRESSION,
  SLUG_CHECK_NAME,
} from "./shared-columns.constants";

import type {
  AbstractConstructor,
  InstanceOf,
  LengthOptions,
  SluggableColumns,
} from "./shared-columns.types";

/** Adds a unique `slug`: the row's identifier, checked to be lower kebab case. */
export function Sluggable<Parent extends AbstractConstructor>(
  Parent: Parent,
  options?: LengthOptions,
): AbstractConstructor<InstanceOf<Parent> & SluggableColumns>;
export function Sluggable(
  Parent: AbstractConstructor,
  { length = DEFAULT_TEXT_LENGTH }: LengthOptions = {},
): AbstractConstructor<SluggableColumns> {
  /** The `slug` column and its check, added to the parent. */
  @Check(SLUG_CHECK_NAME, SLUG_CHECK_EXPRESSION)
  abstract class SluggableEntity extends Parent {
    /** The row's unique kebab case identifier. */
    @Column("varchar", {
      comment: "The identifier, lower kebab case",
      length,
      unique: true,
    })
    slug!: string;
  }

  return SluggableEntity;
}
