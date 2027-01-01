import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import {
  AnalyticalAnswersService,
  AnalyticalIngestService,
} from "@codebase/persistence";

import { ANALYTICAL_QUERY_THREADS } from "../../meanderaw-api.constants";

import {
  EQUATION_SYMBOLS,
  EQUATIONS_SORT,
  EQUATIONS_SQL,
  FLAG_OPERATORS,
  OR_SYMBOL,
  TIGHTEST_BINDING,
} from "./equations.constants";

import type {
  EquationConditionEntity,
  EquationPartEntity,
} from "./equations.entities";
import type {
  EquationRow,
  EquationSymbol,
  WrittenNode,
} from "./equations.types";
import type { GraphQLData } from "@codebase/interface";

/** Each node's operands, in order, by its id. */
type Operands = ReadonlyMap<null | string, readonly EquationRow[]>;

/**
 * Writes the equation of each combined attribute as text, from the DuckLake
 * copies of the expression trees, and keeps them until those change.
 */
@Injectable()
export class EquationsService {
  // 🏗 Dependency Injection

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly analyticalIngestService: AnalyticalIngestService,
    analyticalAnswersService: AnalyticalAnswersService,
  ) {
    this.findAll = analyticalAnswersService.keep(dataSource, async () =>
      this.build(),
    );
  }

  // 🔐 Private Fields

  /** Every equation by its attribute's slug, rebuilt once the copies change. */
  private readonly findAll: () => Promise<
    ReadonlyMap<string, GraphQLData<EquationConditionEntity>[]>
  >;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Every equation as the copies hold it now. */
  private async build(): Promise<
    Map<string, GraphQLData<EquationConditionEntity>[]>
  > {
    const rows = await this.analyticalIngestService.query<EquationRow>(
      this.dataSource,
      {
        sort: EQUATIONS_SORT,
        sql: EQUATIONS_SQL,
        threads: ANALYTICAL_QUERY_THREADS,
      },
    );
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

  /** What must all hold, each once: an equation may share a base with another. */
  private conditions(
    row: EquationRow,
    operands: Operands,
  ): GraphQLData<EquationConditionEntity>[] {
    const conditions =
      row.operator === "and"
        ? (operands.get(row.id) ?? []).flatMap((operand) =>
            this.conditions(operand, operands),
          )
        : [{ parts: [...this.write(row, operands).parts] }];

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
    operands: Operands,
  ): WrittenNode {
    const parts = rows.flatMap(
      (row, index): GraphQLData<EquationPartEntity>[] => {
        const written = this.write(row, operands);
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
  private write(row: EquationRow, operands: Operands): WrittenNode {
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
      const written = this.write(left, operands);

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

  /** What defines an attribute, or null for one that is measured or unknown. */
  public async find(
    slug: string,
  ): Promise<GraphQLData<EquationConditionEntity>[] | null> {
    const equations = await this.findAll();

    return equations.get(slug) ?? null;
  }
}
