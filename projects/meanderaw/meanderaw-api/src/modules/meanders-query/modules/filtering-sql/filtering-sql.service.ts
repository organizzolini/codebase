import { Injectable } from "@nestjs/common";

import { ConditionOperator } from "@codebase/interface";

import {
  attributeOf,
  badInput,
  linksToSql,
} from "../query-lookup/query-lookup.utilities";

import type {
  AttributeCatalog,
  FilterTreeNode,
  NamedAttribute,
  SqlStatement,
} from "../query-lookup/query-lookup.types";
import type {
  Bindings,
  FilterLinks,
  FilterPass,
  FilterPlan,
} from "./filtering-sql.types";

/**
 * Compiles a filter tree into the ids of the meanders it keeps, matching on
 * `meander_attributes` in one pass, on Postgres and on DuckDB.
 */
@Injectable()
export class FilteringSqlService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A placeholder for an id, the same one each time it is bound. */
  private bind(bindings: Bindings, id: string): string {
    let placeholder = bindings.placeholders.get(id);

    if (placeholder === undefined) {
      placeholder = `$${String(bindings.parameters.push(id))}`;
      bindings.placeholders.set(id, placeholder);
    }

    return placeholder;
  }

  /** Links of a required field every meander kept holds, if the node names them. */
  private cover(
    plan: FilterPlan,
    required: NamedAttribute,
  ): FilterLinks | undefined {
    if (plan.kind === "links") {
      return this.isOn(plan, required) ? plan : undefined;
    }
    // What `not` keeps out says nothing of what it keeps.
    if (plan.kind === "not") return undefined;

    const covers = plan.children.map((child) => this.cover(child, required));
    if (plan.kind === "and") return covers.find((cover) => cover !== undefined);

    const all = covers.filter((cover) => cover !== undefined);

    return all.length === covers.length
      ? {
          field: required,
          kind: "links",
          picks: [...new Set(all.flatMap(({ picks }) => picks))],
        }
      : undefined;
  }

  /** The driver's meanders alone, each once. */
  private driverSql(bindings: Bindings, { picks }: FilterLinks): string {
    // A meander holds one value once; anything wider may repeat one.
    const once =
      picks.length === 1 && picks[0]?.parentId !== null ? "" : "distinct ";

    return `select ${once}meander_id as "id" from meander_attributes where ${linksToSql((id) => this.bind(bindings, id), "attribute_id", picks)}`;
  }

  /** Whether a meander holds a pick of the set, adding the set if new. */
  private heldSql(sets: Map<string, FilterLinks>, links: FilterLinks): string {
    const key = links.picks
      .map(({ id }) => id)
      .toSorted()
      .join(",");

    if (!sets.has(key)) sets.set(key, links);
    const bit = 2 ** [...sets.keys()].indexOf(key);

    return `(bit_or("bits") & ${String(bit)}) <> 0`;
  }

  /**
   * Whether every way of meeting the node has a condition on the required field,
   * including or excluding: under `not`, `and` and `or` swap.
   */
  private isKept(
    plan: FilterPlan,
    required: NamedAttribute,
    isExcluded = false,
  ): boolean {
    if (plan.kind === "links") return this.isOn(plan, required);
    if (plan.kind === "not") {
      return this.isKept(plan.child, required, !isExcluded);
    }

    const keeps = (child: FilterPlan): boolean =>
      this.isKept(child, required, isExcluded);

    return (plan.kind === "and") === isExcluded
      ? plan.children.every((child) => keeps(child))
      : plan.children.some((child) => keeps(child));
  }

  /** Whether a condition is on the field, or on one of its values. */
  private isOn({ field }: FilterLinks, required: NamedAttribute): boolean {
    return field.id === required.id || field.parentId === required.id;
  }

  /** A condition checked against the attributes. */
  private linksOf(
    { field, operator, values }: NonNullable<FilterTreeNode["condition"]>,
    catalog: AttributeCatalog,
  ): FilterLinks {
    const named = attributeOf(catalog, field);

    // Before the values, which another operator does not read as slugs.
    if (operator !== ConditionOperator.IS) {
      throw badInput(`Only IS applies to ${field}.`);
    }

    const picks = [...new Set(values)].map((value) =>
      attributeOf(catalog, value, "value"),
    );

    for (const pick of picks) {
      if (pick.id !== named.id && pick.parentId !== named.id) {
        throw badInput(`${pick.slug} is not a value of ${field}.`);
      }
      if (!pick.isFilterable) {
        throw badInput(`${pick.slug} cannot be filtered by.`);
      }
    }

    return { field: named, kind: "links", picks };
  }

  /** Matches an attribute that is a picked value, or a picked field's value. */
  private namedSql(
    bindings: Bindings,
    picks: readonly NamedAttribute[],
  ): string {
    const terms = picks.map(
      ({ id, parentId }) =>
        `${parentId === null ? "parent_id" : "id"} = ${this.bind(bindings, id)}`,
    );

    return `(${terms.join(" or ")})`;
  }

  /** The node over a meander's bits; the driver already holds. */
  private nodeSql(
    plan: FilterPlan,
    sets: Map<string, FilterLinks>,
    driver: FilterLinks | undefined,
  ): string {
    if (plan === driver) return "true";
    if (plan.kind === "links") return this.heldSql(sets, plan);
    if (plan.kind === "not") {
      return `not (${this.nodeSql(plan.child, sets, driver)})`;
    }

    const terms = plan.children.map((child) =>
      this.nodeSql(child, sets, driver),
    );

    return `(${terms.join(` ${plan.kind} `)})`;
  }

  /**
   * One pass over the wanted links, grouped by meander. A driver keeping every
   * value is tested with the rest, not joined.
   */
  private passSql(bindings: Bindings, pass: FilterPass): string {
    const { driver, sets, terms } = pass;
    const semi = this.semiSql(bindings, driver);
    const having =
      driver && semi === "" ? [this.heldSql(sets, driver), ...terms] : terms;
    const links = `select "link".meander_id as "id", "wanted"."bits" from meander_attributes as "link"${semi} inner join (${this.wantedSql(bindings, pass)}) as "wanted" on "wanted".id = "link".attribute_id`;
    // With nothing required, a meander with no wanted link still counts.
    const every = driver ? "" : " union all select id, 0 from meanders";

    return `select "id" from (${links}${every}) as "links" group by "id" having ${having.join(" and ")}`;
  }

  /** The tree with every slug checked. */
  private planOf(node: FilterTreeNode, catalog: AttributeCatalog): FilterPlan {
    const { and, condition, not, or } = node;
    const all = and ?? or;

    if (all) {
      return {
        children: all.map((child) => this.planOf(child, catalog)),
        kind: and ? "and" : "or",
      };
    }
    if (not) return { child: this.planOf(not, catalog), kind: "not" };
    if (condition) return this.linksOf(condition, catalog);

    throw badInput("A filter node sets none of and, or, not or condition.");
  }

  /** A semi join to the driver's meanders, when it picks only some values. */
  private semiSql(bindings: Bindings, driver: FilterLinks | undefined): string {
    // A field among its picks is the required one, picked whole.
    if (!driver || driver.picks.some(({ parentId }) => parentId === null)) {
      return "";
    }

    return ` inner join (select distinct meander_id from meander_attributes where ${linksToSql((id) => this.bind(bindings, id), "attribute_id", driver.picks)}) as "driver" on "driver".meander_id = "link".meander_id`;
  }

  /** Each wanted attribute with a bit set for each set holding it. */
  private wantedSql(bindings: Bindings, { driver, sets }: FilterPass): string {
    const bits = [...sets.values()].map(
      ({ picks }, index) =>
        `case when ${this.namedSql(bindings, picks)} then ${String(2 ** index)} else 0 end`,
    );
    const picks = [...sets.values(), ...(driver ? [driver] : [])].flatMap(
      (links) => links.picks,
    );

    return `select id, ${bits.join(" + ")} as "bits" from attributes where ${this.namedSql(bindings, [...new Set(picks)])}`;
  }

  // 🌎 Public Methods

  /**
   * Selects each meander `id` the tree and every `opened` node keep; only the
   * tree meets required filters.
   * @throws NOT_FOUND or BAD_USER_INPUT.
   */
  public compile(
    root: FilterTreeNode | undefined,
    catalog: AttributeCatalog,
    opened: readonly FilterPlan[] = [],
  ): Omit<SqlStatement, "sort"> {
    const plan = root && this.planOf(root, catalog);
    const drivers = catalog.required.map((required) => {
      if (!plan || !this.isKept(plan, required)) {
        throw badInput(
          `A query must filter by ${required.slug}: a condition on it, including or excluding values, can be changed but not removed.`,
        );
      }

      // An exclusion picks no links, so every link of the field is read.
      return (
        this.cover(plan, required) ?? {
          field: required,
          kind: "links" as const,
          picks: [required],
        }
      );
    });
    const [driver] = drivers;
    const bindings: Bindings = { parameters: [], placeholders: new Map() };
    const sets = new Map<string, FilterLinks>();
    const terms = [...(plan ? [plan] : []), ...opened].map((node) =>
      this.nodeSql(node, sets, driver),
    );

    // Most pages: nothing to test beyond the driver, so no grouping.
    if (sets.size === 0) {
      return {
        parameters: bindings.parameters,
        sql: driver
          ? this.driverSql(bindings, driver)
          : `select id from meanders`,
      };
    }

    return {
      parameters: bindings.parameters,
      sql: this.passSql(bindings, { driver, sets, terms }),
    };
  }

  /** Every slug the tree names, fields and values. */
  public slugsOf(node: FilterTreeNode): string[] {
    const { condition, not } = node;
    const children = node.and ?? node.or ?? (not ? [not] : []);

    return [
      ...(condition ? [condition.field, ...condition.values] : []),
      ...children.flatMap((child) => this.slugsOf(child)),
    ];
  }
}
