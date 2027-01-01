import { Injectable } from "@nestjs/common";

import {
  EQUATION_SYMBOLS,
  FLAG_OPERATORS,
  OR_SYMBOL,
  TIGHTEST_BINDING,
} from "./equation-text.constants";

import type {
  EquationConditionEntity,
  EquationPartEntity,
} from "./equation-text.entities";
import type {
  EquationOperands,
  EquationRow,
  EquationSymbol,
  WrittenNode,
} from "./equation-text.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Writes expression trees as text a person can read.
 */
@Injectable()
export class EquationTextService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What must all hold, each once: an equation may share a base with another. */
  private conditions(
    row: EquationRow,
    operands: EquationOperands,
  ): GraphQLData<EquationConditionEntity>[] {
    const conditions =
      row.operator === "and"
        ? (operands.get(row.id) ?? []).flatMap((operand) =>
            this.conditions(operand, operands),
          )
        : [{ parts: [...this.writeNode(row, operands).parts] }];

    return [
      ...new Map(
        conditions.map((condition) => [JSON.stringify(condition), condition]),
      ).values(),
    ];
  }

  /** Whether a node answers yes or no. */
  private isFlag(row: EquationRow): boolean {
    return row.operator === null
      ? row.attribute_slug !== null && row.attribute_is_flag === true
      : FLAG_OPERATORS.has(row.operator);
  }

  /** The operands with the symbol between them, in parentheses where needed. */
  private join(
    rows: readonly EquationRow[],
    { binding, symbol }: EquationSymbol,
    operands: EquationOperands,
  ): WrittenNode {
    const parts = rows.flatMap(
      (row, index): GraphQLData<EquationPartEntity>[] => {
        const written = this.writeNode(row, operands);
        const isLoose =
          written.binding < binding ||
          (written.binding === binding &&
            (index > 0 || written.symbol !== symbol));

        return [
          ...(index > 0 ? [{ attribute: null, text: symbol }] : []),
          ...(isLoose ? this.parenthesize(written) : written.parts),
        ];
      },
    );

    return { binding, parts, symbol };
  }

  /** A node in parentheses. */
  private parenthesize({
    parts,
  }: WrittenNode): GraphQLData<EquationPartEntity>[] {
    return [
      { attribute: null, text: "(" },
      ...parts,
      { attribute: null, text: ")" },
    ];
  }

  /** A node as text; flags that add up to one or more read as "or". */
  private writeNode(row: EquationRow, operands: EquationOperands): WrittenNode {
    const [left, right] = operands.get(row.id) ?? [];
    const symbol = EQUATION_SYMBOLS[row.operator ?? ""];

    if (left === undefined) {
      return {
        binding: TIGHTEST_BINDING,
        parts: [
          {
            attribute: row.attribute_slug,
            text: row.attribute_name ?? String(row.value),
          },
        ],
      };
    }

    if (symbol === undefined) {
      const written = this.writeNode(left, operands);

      return {
        binding: TIGHTEST_BINDING,
        parts: [
          { attribute: null, text: "not " },
          ...(written.binding < TIGHTEST_BINDING
            ? this.parenthesize(written)
            : written.parts),
        ],
      };
    }

    const added = left.operator === "add" ? (operands.get(left.id) ?? []) : [];
    const isAny =
      row.operator === "atLeast" &&
      right?.value === 1 &&
      added.length > 0 &&
      added.every((flag) => this.isFlag(flag));

    return isAny
      ? this.join(added, OR_SYMBOL, operands)
      : this.join(operands.get(row.id) ?? [], symbol, operands);
  }

  // 🌎 Public Methods

  /** Every equation by the slug it defines, from all their nodes, operands in order. */
  public write(
    rows: readonly EquationRow[],
  ): Map<string, GraphQLData<EquationConditionEntity>[]> {
    const operands = new Map<null | string, EquationRow[]>();

    for (const row of rows) {
      const siblings = operands.get(row.parent_id) ?? [];
      operands.set(row.parent_id, [...siblings, row]);
    }

    return new Map(
      rows.flatMap((row) =>
        row.defines === null
          ? []
          : [[row.defines, this.conditions(row, operands)] as const],
      ),
    );
  }
}
