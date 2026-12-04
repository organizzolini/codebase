import { Check, Column } from "typeorm";

import {
  DEFAULT_EMOJI_LENGTH,
  EMOJI_CHECK_EXPRESSION,
  EMOJI_CHECK_NAME,
} from "./shared-columns.constants";

import type {
  AbstractConstructor,
  EmotableColumns,
  EmotableOptions,
  InstanceOf,
} from "./shared-columns.types";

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
