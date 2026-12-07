import { Check, Column } from "typeorm";

import {
  SYMBOL_CHECK_EXPRESSION,
  SYMBOL_CHECK_NAME,
} from "./shared-columns.constants";

import type {
  AbstractConstructor,
  InstanceOf,
  SymbolizableColumns,
} from "./shared-columns.types";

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
