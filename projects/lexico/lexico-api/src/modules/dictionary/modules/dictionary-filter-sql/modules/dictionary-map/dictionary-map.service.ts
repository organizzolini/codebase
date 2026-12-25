import { Injectable } from "@nestjs/common";

import { DICTIONARY_ATTRIBUTES } from "../../../attributes/attributes.constants";
import { notFound } from "../../dictionary-filter-sql.utilities";
import { TEXT_SOURCES } from "../dictionary-text/dictionary-text.constants";

import {
  DICTIONARY_COLUMNS,
  DICTIONARY_JOINS,
  LIVE_LEXEMES,
} from "./dictionary-map.constants";

import type {
  DictionaryColumn,
  DictionaryRelation,
} from "./dictionary-map.types";
import type {
  QuerySqlCondition,
  QuerySqlMap,
  QuerySqlStorage,
} from "@codebase/persistence";

/**
 * Says where the lemmas and their attributes are stored in DuckDB, for the shared query builder.
 */
@Injectable()
export class DictionaryMapService {
  // 🏗 Dependency Injection

  public constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A category's values, each a comparison with a stored constant. */
  private flagsOf(slug: string, column: DictionaryColumn): QuerySqlStorage {
    const options =
      DICTIONARY_ATTRIBUTES.find((attribute) => attribute.slug === slug)
        ?.options ?? [];
    const term = this.termOf(column);

    return {
      columnOf: (value) => {
        const option = options.find((candidate) => candidate.slug === value);

        if (!option) throw notFound("group or filter", `${slug}/${value}`);

        return `${term} = '${option.value}'`;
      },
      kind: "flags",
      values: options.map((option) => option.slug),
    };
  }

  /** The joins reading the attributes takes, each once. */
  private joinsOf(slugs: readonly string[]): string[] {
    const joins = slugs.flatMap((slug) => {
      const table = DICTIONARY_COLUMNS.get(slug)?.table;

      return table === undefined || table === "lexemes"
        ? []
        : [DICTIONARY_JOINS[table]];
    });

    return [...new Set(joins)];
  }

  /** A text condition's lemmas: a semi-join is faster when no score is read. */
  private matchedBy(relation: DictionaryRelation | undefined): string {
    return relation?.isScored
      ? `${relation.name}.lexeme_id is not null`
      : `lexemes.id in (select lexeme_id from ${String(relation?.name)})`;
  }

  /** A column's term, null for a lemma whose inflection has none. */
  private termOf({ column, table, types }: DictionaryColumn): string {
    const term = `${table}."${column}"`;

    if (!types) return term;

    const list = types.map((type) => `'${type}'`).join(", ");

    return `case when inflections."type" in (${list}) then ${term} end`;
  }

  // 🌎 Public Methods

  /**
   * A category's stored value as text, empty for none, and what it joins.
   * @throws NOT_FOUND for any other attribute.
   */
  public expressionOf(slug: string): { joins: string[]; value: string } {
    const column = DICTIONARY_COLUMNS.get(slug);

    if (!column) throw notFound("attribute", slug);

    return {
      joins: this.joinsOf([slug]),
      value: `coalesce(${this.termOf(column)}, '')`,
    };
  }

  /**
   * One query's map: live lemmas, the joins its fields read, and each scored
   * relation of text matches, one row a lemma.
   */
  public mapOf(
    fields: readonly string[],
    relations: ReadonlyMap<QuerySqlCondition, DictionaryRelation>,
  ): QuerySqlMap {
    const scored = [...relations.values()].flatMap(({ isScored, name }) =>
      isScored ? [name] : [],
    );
    const matches = [...new Set(scored)].map(
      (name) => `left join ${name} on ${name}.lexeme_id = lexemes.id`,
    );

    return {
      items: {
        from: [LIVE_LEXEMES, ...this.joinsOf(fields), ...matches].join(" "),
        id: "lexemes.id",
      },
      read: (slug) => {
        const column = DICTIONARY_COLUMNS.get(slug);

        if (column) return this.flagsOf(slug, column);

        return TEXT_SOURCES.has(slug)
          ? {
              filter: async (condition) =>
                await Promise.resolve(this.matchedBy(relations.get(condition))),
              kind: "custom",
            }
          : undefined;
      },
      ties: ["lexemes.id"],
    };
  }
}
