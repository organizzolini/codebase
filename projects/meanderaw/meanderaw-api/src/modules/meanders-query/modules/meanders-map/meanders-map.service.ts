import { Injectable } from "@nestjs/common";

import { AttributeValueType } from "@codebase/interface/attributes";

import { BITS_PER_COLUMN, MEANDER_COLUMNS } from "./meanders-map.constants";

import type {
  AttributeCatalog,
  NamedAttribute,
} from "../query-lookup/query-lookup.types";
import type { MeandersPass } from "./meanders-map.types";
import type {
  QuerySqlBinder,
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

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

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

  /** A number, 0 where no count of it is stored. */
  private numberOf(
    { id }: NamedAttribute,
    pass: MeandersPass,
    binder: QuerySqlBinder,
  ): QuerySqlStorage {
    const name = `"number_${String(pass.columns.length)}"`;
    pass.columns.push(
      `case when "option".parent_id = ${binder.bind(id, "uuid")} then "option"."value" end as ${name}`,
    );
    pass.aggregates.push(`max("wanted".${name}) as ${name}`);

    return {
      kind: "column",
      sql: `coalesce(held.${name}, 0)`,
      type: "double precision",
    };
  }

  /** The attributes named that the links alone hold, and their storages. */
  private passOf(
    slugs: readonly string[],
    catalog: AttributeCatalog,
    binder: QuerySqlBinder,
  ): MeandersPass {
    const pass: MeandersPass = {
      aggregates: [],
      columns: [],
      storages: new Map(),
      wanted: [],
    };
    const all = [...catalog.bySlug.values()];

    for (const slug of new Set(slugs)) {
      const attribute = catalog.bySlug.get(slug);
      if (
        attribute?.level !== "attribute" ||
        MEANDER_COLUMNS.includes(attribute.slug)
      ) {
        continue;
      }

      pass.wanted.push(
        `"option".parent_id = ${binder.bind(attribute.id, "uuid")}`,
      );
      pass.storages.set(
        slug,
        attribute.valueType === AttributeValueType.NUMBER
          ? this.numberOf(attribute, pass, binder)
          : this.flagsOf(
              all.filter(({ parentId }) => parentId === attribute.id),
              pass,
              binder,
            ),
      );
    }

    return pass;
  }

  // 🌎 Public Methods

  /**
   * The map of a query naming `slugs`: meanders, joined to one pass over the
   * links of those not on their own row.
   */
  public mapOf(
    slugs: readonly string[],
    catalog: AttributeCatalog,
    binder: QuerySqlBinder,
  ): QuerySqlMap {
    const { aggregates, columns, storages, wanted } = this.passOf(
      slugs,
      catalog,
      binder,
    );
    const held =
      columns.length === 0
        ? ""
        : ` left join (select "link".meander_id, ${aggregates.join(", ")} from meander_attributes as "link" inner join (select "option".id, ${columns.join(", ")} from attributes as "option" where ${wanted.join(" or ")}) as "wanted" on "wanted".id = "link".attribute_id group by "link".meander_id) as held on held.meander_id = "meander".id`;

    for (const column of MEANDER_COLUMNS) {
      storages.set(column, {
        kind: "column",
        sql: `"meander"."${column}"`,
        type: "bigint",
      });
    }

    return {
      items: { from: `meanders as "meander"${held}`, id: `"meander".id` },
      read: (slug) => storages.get(slug),
      ties: [
        ...MEANDER_COLUMNS.map((column) => `"meander"."${column}"`),
        `"meander".code`,
      ],
    };
  }
}
