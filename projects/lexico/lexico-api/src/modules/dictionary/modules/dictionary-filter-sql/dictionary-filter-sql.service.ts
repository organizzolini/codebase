import { Inject, Injectable } from "@nestjs/common";

import { ConditionOperator } from "@codebase/interface";
import {
  compileFilter,
  type QuerySqlBinder,
  type QuerySqlCondition,
  type QuerySqlMap,
  type QuerySqlNode,
} from "@codebase/persistence";

import { OTHER_HEADING } from "../attributes/attributes.constants";
import { AttributesService } from "../attributes/attributes.service";
import { MeaningService } from "../meaning/meaning.service";

import {
  badInput,
  headingOptionsOf,
  notFound,
  refusalOf,
} from "./dictionary-filter-sql.utilities";
import { DictionaryMapService } from "./modules/dictionary-map/dictionary-map.service";
import { TEXT_SOURCES } from "./modules/dictionary-text/dictionary-text.constants";
import { DictionaryTextService } from "./modules/dictionary-text/dictionary-text.service";

import type {
  DictionaryCondition,
  DictionaryFilter,
  DictionaryReading,
} from "./dictionary-filter-sql.types";
import type { DictionaryRelation } from "./modules/dictionary-map/dictionary-map.types";
import type {
  PostgresStatement,
  TextMatches,
} from "./modules/dictionary-text/dictionary-text.types";
import type { FilteringInput, FilterNodeInput } from "@codebase/interface";

/**
 * Readies a dictionary filter for the shared query builder: checks it, drops its blanks, and matches its text in Postgres.
 */
@Injectable()
export class DictionaryFilterSqlService {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(AttributesService)
    private readonly attributesService: AttributesService,
    @Inject(DictionaryMapService)
    private readonly mapService: DictionaryMapService,
    @Inject(DictionaryTextService)
    private readonly textService: DictionaryTextService,
    @Inject(MeaningService) private readonly meaningService: MeaningService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Notes what a text or meaning condition asks a database for. */
  private askFor(
    condition: DictionaryCondition,
    queries: readonly string[],
    {
      isAlternative,
      reading,
    }: { isAlternative: boolean; reading: DictionaryReading },
  ): void {
    const { field, operator } = condition;
    const sources = TEXT_SOURCES.get(field);

    if (operator === ConditionOperator.MEANS || !sources) {
      const words = this.meaningService.wordsOf(reading.wordings, queries);
      reading.meanings.set(condition, words);
      return;
    }
    // Literal operators rank only against alternatives.
    const isScored = isAlternative || this.textService.isScoring(operator);
    const search = { isScored, operator, sources, values: queries };
    reading.searches.set(condition, search);
  }

  /** What Postgres found for one text condition, as a DuckDB relation. */
  private matchedSelect(
    matches: TextMatches | undefined,
    binder: QuerySqlBinder,
  ): string {
    const noScore = "cast(null as double precision)";

    if (!matches) {
      return `select cast(null as uuid) as lexeme_id, ${noScore} as score, ${noScore} as latin_score where false`;
    }

    const column = (values: string): string =>
      `unnest(string_to_array(${binder.bind(values, "text")}, ','))`;
    const score = (values: null | string): string =>
      values === null
        ? noScore
        : `cast(nullif(${column(values)}, '') as double precision)`;

    return `select cast(${column(matches.ids)} as uuid) as lexeme_id, ${score(matches.scores)} as score, ${score(matches.latin_scores)} as latin_score`;
  }

  /** A checked condition, or nothing for blank values. */
  private readCondition(
    { field, operator, values }: DictionaryCondition,
    reading: DictionaryReading,
    isAlternative: boolean,
  ): QuerySqlCondition | undefined {
    const attribute = this.attributesService
      .findAll()
      .attributes.find(({ slug }) => slug === field);

    if (!attribute) throw notFound("attribute", field);
    if (!attribute.operators.includes(operator)) {
      throw badInput(`${operator} does not apply to ${field}.`);
    }

    const sources = TEXT_SOURCES.get(field);

    if (!sources && operator !== ConditionOperator.MEANS) {
      const slugs = this.readOptions({ field, operator, values });

      return slugs && { field, operator, values: slugs };
    }

    const condition = { field, operator, values };
    const queries = this.textService.queriesOf(values);
    if (queries.length === 0) return undefined;
    this.askFor(condition, queries, { isAlternative, reading });

    return condition;
  }

  /** The tree without its blanks, or nothing when only blanks are left. */
  private readNode(
    { and, condition, not, or }: FilterNodeInput,
    reading: DictionaryReading,
    isAlternative: boolean,
  ): QuerySqlNode | undefined {
    const children = and ?? or;

    if (children) {
      const read = children.flatMap(
        (child) =>
          this.readNode(child, reading, isAlternative || Boolean(or)) ?? [],
      );
      if (read.length === 0) return undefined;

      return and ? { and: read } : { or: read };
    }
    if (not) {
      const read = this.readNode(not, reading, false);

      return read && { not: read };
    }
    if (condition) {
      const read = this.readCondition(condition, reading, isAlternative);
      if (read) reading.fields.add(read.field);

      return read && { condition: read };
    }

    throw badInput("A filter node sets none of and, or, not or condition.");
  }

  /** A category's known slugs, or nothing when `is` names none. */
  private readOptions({
    field,
    operator,
    values,
  }: DictionaryCondition): string[] | undefined {
    const isAny = operator === ConditionOperator.ANY;
    const headings = headingOptionsOf(field);
    // `any` excepts values, never `other`, the lack of one.
    const options = isAny
      ? headings.filter((heading) => heading !== OTHER_HEADING)
      : headings;
    const slugs = values.filter((value) => value.trim() !== "");

    for (const value of slugs) {
      if (!options.some(({ slug }) => slug === value)) {
        throw refusalOf(
          value,
          `${value} is not a value of ${field}.`,
          notFound("group or filter", `${field}/${value}`),
        );
      }
    }

    return isAny || slugs.length > 0 ? slugs : undefined;
  }

  /** A tree read as far as it goes without a database, refusing a bad one. */
  private readTree(filtering: FilteringInput | undefined): DictionaryReading {
    const reading: DictionaryReading = {
      fields: new Set(),
      filter: undefined,
      meanings: new Map(),
      searches: new Map(),
      wordings: new Set(),
    };
    reading.filter = filtering && this.readNode(filtering.root, reading, false);

    return reading;
  }

  /** Adds each text and meaning condition's matches to the statement. */
  private async relationsOf(
    { meanings, searches }: DictionaryReading,
    binder: QuerySqlBinder,
  ): Promise<Map<QuerySqlCondition, DictionaryRelation>> {
    const found = await this.textService.matchesOf([...searches.values()]);
    const relations = new Map(
      [...searches].map(([condition, { isScored }], index) => [
        condition,
        {
          isScored,
          name: binder.with(this.matchedSelect(found[index], binder)),
        },
      ]),
    );
    const names = await this.meaningService.relationsOf(
      [...meanings.values()],
      binder,
    );
    for (const [index, condition] of [...meanings.keys()].entries()) {
      relations.set(condition, { isScored: true, name: String(names[index]) });
    }

    return relations;
  }

  /**
   * A lemma's best score among the conditions that made it match: `and` gives
   * none unless all of it matches, and `not` gives none.
   */
  private async scoreOf(
    node: QuerySqlNode,
    column: "latin_score" | "score",
    context: {
      binder: QuerySqlBinder;
      /** Whether an `or` holds the node, so it may not match. */
      isAlternative: boolean;
      map: QuerySqlMap;
      relations: ReadonlyMap<QuerySqlCondition, DictionaryRelation>;
    },
  ): Promise<string | undefined> {
    if (node.condition) {
      const relation = context.relations.get(node.condition);

      return relation?.isScored ? `${relation.name}.${column}` : undefined;
    }

    const isAlternative = context.isAlternative || Boolean(node.or);
    const terms: string[] = [];
    for (const child of node.and ?? node.or ?? []) {
      const term = await this.scoreOf(child, column, {
        ...context,
        isAlternative,
      });
      if (term !== undefined) terms.push(term);
    }
    if (terms.length === 0) return undefined;

    const best =
      terms.length === 1 ? terms[0] : `greatest(${terms.join(", ")})`;
    if (!node.and || !context.isAlternative) return best;

    const matched = await compileFilter(node, context.map, context.binder);

    return `case when ${matched} then ${String(best)} end`;
  }

  // 🌎 Public Methods

  /** Refuses a bad tree, asking no database. */
  public check(filtering: FilteringInput | undefined): void {
    this.readTree(filtering);
  }

  /** Postgres SQL for `lexeme_id, enclitic` of those lemmas that are a split host, if any. */
  public compileHosts(
    filtering: FilteringInput | undefined,
    lexemeIds: string[],
  ): PostgresStatement | undefined {
    return this.textService.compileHosts(filtering, lexemeIds);
  }

  /** A category's value and joins in DuckDB, over a `lexemes` alias. */
  public expressionOf(slug: string): { joins: string[]; value: string } {
    return this.mapService.expressionOf(slug);
  }

  /**
   * Checks the tree, then adds its text's matches to the binder's statement.
   * @throws NOT_FOUND for an unknown slug, or BAD_USER_INPUT.
   */
  public async prepare(
    filtering: FilteringInput | undefined,
    binder: QuerySqlBinder,
  ): Promise<DictionaryFilter> {
    const reading = this.readTree(filtering);
    const { fields, filter } = reading;
    const relations = await this.relationsOf(reading, binder);
    const map = this.mapService.mapOf([...fields], relations);
    const context = { binder, isAlternative: false, map, relations };
    const noScore = "cast(null as double precision)";

    return {
      filter,
      latinScore:
        (filter && (await this.scoreOf(filter, "latin_score", context))) ??
        noScore,
      map,
      score:
        (filter && (await this.scoreOf(filter, "score", context))) ?? noScore,
    };
  }

  /**
   * Runs a Postgres text statement under its time limit.
   * @throws a BAD_USER_INPUT error past it.
   */
  public async queryText<Rows>(statement: PostgresStatement): Promise<Rows> {
    return this.textService.queryText<Rows>(statement);
  }
}
