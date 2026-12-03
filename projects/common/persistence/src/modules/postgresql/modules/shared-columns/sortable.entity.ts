import { Column } from "typeorm";

import { RANK_NUMBER_TRANSFORMER } from "./shared-columns.constants";

import type {
  AbstractConstructor,
  InstanceOf,
  SortableColumns,
} from "./shared-columns.types";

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
