import { Injectable } from "@nestjs/common";

import { AttributeValueType } from "@codebase/interface/attributes";
import { QuerySqlFilterService } from "@codebase/persistence";

import { BITS_PER_COLUMN, MEANDER_COLUMNS } from "./meanders-map.constants";

import type {
  AttributeCatalog,
  NamedAttribute,
} from "../query-lookup/query-lookup.types";
import type {
  LinkedCondition,
  MeandersPass,
  MeandersPasses,
  MeandersRead,
  NumberBit,
  NumberCondition,
  NumberConditions,
} from "./meanders-map.types";
import type {
  QuerySqlBinder,
  QuerySqlCondition,
  QuerySqlMap,
  QuerySqlStorage,
} from "@codebase/persistence";

/**
 * Says where the meanders and each of their attributes are stored, for the
 * shared query builder, on Postgres and DuckDB.
 */
@Injectable()
export class MeandersMapService {
  // 🏗 Dependency Injection

  constructor(private readonly querySqlFilterService: QuerySqlFilterService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The bits as columns of the pass, and the test of whether a meander holds
   * each.
   */
  private bitsOf(
    bits: readonly NumberBit[],
    pass: MeandersPass,
    binder: QuerySqlBinder,
  ): string[] {
    const tests: string[] = [];

    for (let start = 0; start < bits.length; start += BITS_PER_COLUMN) {
      const name = `"met_${String(start / BITS_PER_COLUMN)}"`;
      const terms = bits
        .slice(start, start + BITS_PER_COLUMN)
        .map(({ id, sql }, place) => {
          const bit = String(1n << BigInt(place));
          tests.push(`held.${name} & ${bit}`);

          return `case when "option".parent_id = ${binder.bind(id, "uuid")} and ${sql} then ${bit} else 0 end`;
        });
      pass.columns.push(`(${terms.join(" + ")})::bigint as ${name}`);
      pass.aggregates.push(`bit_or("wanted".${name}) as ${name}`);
    }
    for (const id of new Set(bits.map((each) => each.id))) {
      pass.wanted.push(`"option".parent_id = ${binder.bind(id, "uuid")}`);
    }

    return tests;
  }

  /** Each condition's term over the bits it adds to the pass. */
  private bitTermsOf(
    linked: readonly LinkedCondition[],
    pass: MeandersPass,
    binder: QuerySqlBinder,
  ): [string, string][] {
    // A first bit a field, saying it has a value at all, then one a condition.
    const fields = [...new Set(linked.map(({ id }) => id))];
    const tests = this.bitsOf(
      [...fields.map((id) => ({ id, sql: "true" })), ...linked],
      pass,
      binder,
    );

    return linked.map(({ id, key, zero }, index) => {
      const stored = String(tests[fields.indexOf(id)]);
      const met = String(tests[fields.length + index]);

      return [key, `(${met}) <> 0 or (coalesce(${stored}, 0) = 0 and ${zero})`];
    });
  }

  /** The distinct conditions on numbers the links hold. */
  private comparedOf(
    conditions: readonly QuerySqlCondition[],
    catalog: AttributeCatalog,
  ): [string, NumberCondition][] {
    const distinct = new Map(
      conditions.map((condition) => [this.keyOf(condition), condition]),
    );

    return [...distinct].flatMap(([key, condition]) => {
      const attribute = catalog.bySlug.get(condition.field);

      return attribute && this.isLinkedNumber(attribute)
        ? [[key, { condition, id: attribute.id }]]
        : [];
    });
  }

  /** The shared builder's own comparison, of `column` in a value's place. */
  private async comparisonOf(
    condition: QuerySqlCondition,
    column: string,
    binder: QuerySqlBinder,
  ): Promise<string> {
    const map: QuerySqlMap = {
      items: { from: "", id: "" },
      read: () => ({ kind: "column", sql: column, type: "double precision" }),
      ties: [""],
    };

    return this.querySqlFilterService.compileFilter({ condition }, map, binder);
  }

  /**
   * A category's values as flags, each a bit of the meander's `bit_or`, over
   * as many columns as they need.
   */
  private flagsOf(
    values: readonly NamedAttribute[],
    pass: MeandersPass,
    binder: QuerySqlBinder,
  ): QuerySqlStorage {
    const slugs = values.map(({ slug }) => slug);
    const names: string[] = [];

    for (let start = 0; start < values.length; start += BITS_PER_COLUMN) {
      const name = `"bits_${String(pass.columns.length)}"`;
      const bits = values
        .slice(start, start + BITS_PER_COLUMN)
        .map(
          ({ id }, bit) =>
            `when "option".id = ${binder.bind(id, "uuid")} then ${String(1n << BigInt(bit))}`,
        );
      names.push(name);
      pass.columns.push(`case ${bits.join(" ")} else 0 end::bigint as ${name}`);
      pass.aggregates.push(`bit_or("wanted".${name}) as ${name}`);
    }

    return {
      columnOf: (value) => {
        const place = slugs.indexOf(value);
        if (place === -1) throw new RangeError(`${value} is not a value.`);
        const bit = String(1n << BigInt(place % BITS_PER_COLUMN));
        const name = String(names[Math.floor(place / BITS_PER_COLUMN)]);

        return `(held.${name} & ${bit}) <> 0`;
      },
      kind: "flags",
      values: slugs,
    };
  }

  /** Whether an attribute is a number only the links hold. */
  private isLinkedNumber({ slug, valueType }: NamedAttribute): boolean {
    return (
      valueType === AttributeValueType.NUMBER && !MEANDER_COLUMNS.includes(slug)
    );
  }

  /** A pass's left join to the meanders, or nothing where it reads none. */
  private joinOf(
    alias: string,
    { aggregates, columns, wanted }: MeandersPass,
  ): string {
    if (columns.length === 0) return "";

    return ` left join (select "link".meander_id, ${aggregates.join(", ")} from meander_attributes as "link" inner join (select "option".id, ${columns.join(", ")} from attributes as "option" where ${wanted.join(" or ")}) as "wanted" on "wanted".id = "link".attribute_id group by "link".meander_id) as ${alias} on ${alias}.meander_id = "meander".id`;
  }

  /** Names a condition, however often a query repeats it. */
  private keyOf({ field, operator, values }: QuerySqlCondition): string {
    return JSON.stringify([field, operator, values]);
  }

  /**
   * A number held by the links: its conditions answered as prepared, and its
   * value only where it is grouped or sorted by.
   */
  private numberOf(
    terms: ReadonlyMap<string, string>,
    value: string | undefined,
  ): QuerySqlStorage {
    return {
      filter: async (condition) => {
        const term = await Promise.resolve(terms.get(this.keyOf(condition)));
        if (term === undefined) {
          throw new RangeError(`${condition.field} was not prepared.`);
        }

        return term;
      },
      kind: "custom",
      // As a heading's slug: no `.0`, and a dot written `-`.
      slug: (key) =>
        String.raw`replace(regexp_replace(${key}::text, '\.0$', ''), '.', '-')`,
      ...(value !== undefined && {
        headings: () => value,
        sortKey: () => value,
      }),
    };
  }

  /**
   * Each linked number condition's term: over its value where read, else
   * bits. `any` without exceptions is always met.
   */
  private async numbersMetOf(
    { binder, conditions, values }: NumberConditions,
    catalog: AttributeCatalog,
    pass: MeandersPass,
  ): Promise<Map<string, string>> {
    const compiled = await Promise.all(
      this.comparedOf(conditions, catalog).map(
        async ([key, { condition, id }]): Promise<
          LinkedCondition | { key: string; sql: string }
        > => {
          const { field, operator } = condition;
          if (operator === "any" && condition.values.length === 0) {
            return { key, sql: "true" };
          }
          const value = values.get(field);
          const column = value ?? `"option"."value"`;
          const sql = await this.comparisonOf(condition, column, binder);
          if (value !== undefined) return { key, sql };
          // Also asked of the 0 a meander with none holds.
          const zero = await this.comparisonOf(condition, "0", binder);

          return { id, key, sql, zero };
        },
      ),
    );
    const linked: LinkedCondition[] = [];
    const terms = new Map<string, string>();

    for (const each of compiled) {
      if ("zero" in each) linked.push(each);
      else terms.set(each.key, each.sql);
    }

    return new Map([...terms, ...this.bitTermsOf(linked, pass, binder)]);
  }

  /**
   * A number's term for a level or a sort, 0 where no count of it is stored.
   */
  private numberTermOf(
    { id }: NamedAttribute,
    pass: MeandersPass,
    binder: QuerySqlBinder,
  ): string {
    const name = `"number_${String(pass.columns.length)}"`;
    const own = `"option".parent_id = ${binder.bind(id, "uuid")}`;
    pass.wanted.push(own);
    pass.columns.push(`case when ${own} then "option"."value" end as ${name}`);
    pass.aggregates.push(`max("wanted".${name}) as ${name}`);

    return `coalesce(counted.${name}, 0)`;
  }

  /** The term of each number whose value a level or a sort reads. */
  private numberTermsOf(
    { binder, read }: MeandersRead & Pick<NumberConditions, "binder">,
    catalog: AttributeCatalog,
    pass: MeandersPass,
  ): Map<string, string> {
    const values = new Map<string, string>();

    for (const slug of new Set(read)) {
      const attribute = catalog.bySlug.get(slug);
      if (attribute && this.isLinkedNumber(attribute)) {
        values.set(slug, this.numberTermOf(attribute, pass, binder));
      }
    }

    return values;
  }

  /** The passes over the links, and the storages of what only they hold. */
  private async passesOf(
    { conditions, read }: MeandersRead,
    catalog: AttributeCatalog,
    binder: QuerySqlBinder,
  ): Promise<MeandersPasses> {
    const passes: MeandersPasses = {
      flags: { aggregates: [], columns: [], wanted: [] },
      numbers: { aggregates: [], columns: [], wanted: [] },
      storages: new Map(),
    };
    const values = this.numberTermsOf(
      { binder, conditions, read },
      catalog,
      passes.numbers,
    );
    const terms = await this.numbersMetOf(
      { binder, conditions, values },
      catalog,
      passes.flags,
    );
    const all = [...catalog.bySlug.values()];
    const named = [...conditions.map(({ field }) => field), ...read];

    for (const slug of new Set(named)) {
      const attribute = catalog.bySlug.get(slug);
      if (
        attribute?.level !== "attribute" ||
        MEANDER_COLUMNS.includes(attribute.slug)
      ) {
        continue;
      }

      if (attribute.valueType === AttributeValueType.NUMBER) {
        passes.storages.set(slug, this.numberOf(terms, values.get(slug)));
        continue;
      }
      passes.flags.wanted.push(
        `"option".parent_id = ${binder.bind(attribute.id, "uuid")}`,
      );
      const held = all.filter(({ parentId }) => parentId === attribute.id);
      passes.storages.set(slug, this.flagsOf(held, passes.flags, binder));
    }

    return passes;
  }

  // 🌎 Public Methods

  /**
   * A statement's map: meanders, joined to passes over the links for what it
   * compares, groups and sorts.
   */
  public async mapOf(
    read: MeandersRead,
    catalog: AttributeCatalog,
    binder: QuerySqlBinder,
  ): Promise<QuerySqlMap> {
    const { flags, numbers, storages } = await this.passesOf(
      read,
      catalog,
      binder,
    );
    const joins = `${this.joinOf("held", flags)}${this.joinOf("counted", numbers)}`;

    for (const column of MEANDER_COLUMNS) {
      storages.set(column, {
        kind: "column",
        sql: `"meander"."${column}"`,
        type: "bigint",
      });
    }

    return {
      items: { from: `meanders as "meander"${joins}`, id: `"meander".id` },
      read: (slug) => storages.get(slug),
      ties: [
        ...MEANDER_COLUMNS.map((column) => `"meander"."${column}"`),
        `"meander".code`,
      ],
    };
  }
}
