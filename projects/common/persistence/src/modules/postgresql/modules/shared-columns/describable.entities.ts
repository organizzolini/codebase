import { Column } from "typeorm";

import type {
  AbstractConstructor,
  DescribableColumns,
  DescribableOptions,
  InstanceOf,
} from "./shared-columns.types";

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
