import { Column } from "typeorm";

import { DEFAULT_TEXT_LENGTH } from "./shared-columns.constants";

import type {
  AbstractConstructor,
  InstanceOf,
  LengthOptions,
  NameableColumns,
} from "./shared-columns.types";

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
