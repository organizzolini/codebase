import { Inject, Injectable } from "@nestjs/common";

import { ConditionOperator } from "@codebase/interface";
import {
  type QuerySqlBinder,
  type QuerySqlCondition,
  QuerySqlFilterService,
  type QuerySqlMap,
  type QuerySqlNode,
} from "@codebase/persistence";

import { OTHER_HEADING } from "../attributes/attributes.constants";
import { AttributesService } from "../attributes/attributes.service";
import { DictionaryErrorsService } from "../dictionary-requests/modules/dictionary-errors/dictionary-errors.service";
import { MeaningService } from "../meaning/meaning.service";

import { DictionaryMapService } from "./modules/dictionary-map/dictionary-map.service";
import { TEXT_SOURCES } from "./modules/dictionary-text/dictionary-text.constants";
import { DictionaryTextService } from "./modules/dictionary-text/dictionary-text.service";

import type {
  DictionaryCondition,
  DictionaryFilter,
  DictionaryReading,
} from "./dictionary-filtering.types";
import type { DictionaryRelation } from "./modules/dictionary-map/dictionary-map.types";
import type { FilteringInput, FilterNodeInput } from "@codebase/interface";

/**
 * Readies a dictionary filter for the shared query builder: checks it, drops its blanks, and matches its text in Postgres.
 */
@Injectable()
export class DictionaryFilteringService {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(AttributesService)
    private readonly attributesService: AttributesService,
    @Inject(DictionaryErrorsService)
    private readonly dictionaryErrorsService: DictionaryErrorsService,
    @Inject(DictionaryMapService)
    private readonly mapService: DictionaryMapService,
    @Inject(DictionaryTextService)
    private readonly textService: DictionaryTextService,
    @Inject(MeaningService) private readonly meaningService: MeaningService,
    private readonly querySqlFilterService: QuerySqlFilterService,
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

  /** A checked condition, or nothing for blank values. */
  private readCondition(
    { field, operator, values }: DictionaryCondition,
    reading: DictionaryReading,
    isAlternative: boolean,
  ): QuerySqlCondition | undefined {
    const attribute = this.attributesService
      .findAll()
      .attributes.find(({ slug }) => slug === field);

    if (!attribute)
      throw this.dictionaryErrorsService.notFound("attribute", field);
    if (!attribute.operators.includes(operator)) {
      throw this.dictionaryErrorsService.badInput(
        `${operator} does not apply to ${field}.`,
      );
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

    throw this.dictionaryErrorsService.badInput(
      "A filter node sets none of and, or, not or condition.",
    );
  }

  /** A category's known slugs, or nothing when `is` names none. */
  private readOptions({
    field,
    operator,
    values,
  }: DictionaryCondition): string[] | undefined {
    const isAny = operator === ConditionOperator.ANY;
    const headings = this.attributesService.headingOptionsOf(field);
    // `any` excepts values, never `other`, the lack of one.
    const options = isAny
      ? headings.filter((heading) => heading !== OTHER_HEADING)
      : headings;
    const slugs = values.filter((value) => value.trim() !== "");

    for (const value of slugs) {
      if (!options.some(({ slug }) => slug === value)) {
        throw this.attributesService.refusalOf(
          value,
          `${value} is not a value of ${field}.`,
          this.dictionaryErrorsService.notFound(
            "group or filter",
            `${field}/${value}`,
          ),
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
    const texts = await this.textService.relationsOf(
      [...searches.values()],
      binder,
    );
    const relations = new Map(
      [...searches].map(([condition, { isScored }], index) => [
        condition,
        { isScored, name: String(texts[index]) },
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
   * A lemma's best scores among the conditions that made it match: `and` gives
   * none unless all of it matches, and `not` gives none.
   */
  private async scoresOf(
    node: QuerySqlNode,
    context: {
      binder: QuerySqlBinder;
      /** Whether an `or` holds the node, so it may not match. */
      isAlternative: boolean;
      map: QuerySqlMap;
      relations: ReadonlyMap<QuerySqlCondition, DictionaryRelation>;
    },
  ): Promise<[latinScore: string, score: string] | undefined> {
    if (node.condition) {
      const relation = context.relations.get(node.condition);

      return relation?.isScored
        ? [`${relation.name}.latin_score`, `${relation.name}.score`]
        : undefined;
    }

    const isAlternative = context.isAlternative || Boolean(node.or);
    const found: [string, string][] = [];
    for (const child of node.and ?? node.or ?? []) {
      const scores = await this.scoresOf(child, { ...context, isAlternative });
      if (scores) found.push(scores);
    }
    if (found.length === 0) return undefined;

    const guard =
      node.and && context.isAlternative
        ? await this.querySqlFilterService.compileFilter(
            node,
            context.map,
            context.binder,
          )
        : undefined;
    const bestOf = (terms: string[]): string => {
      const list = terms.join(", ");
      const best = terms.length === 1 ? list : `greatest(${list})`;

      return guard ? `case when ${guard} then ${best} end` : best;
    };

    return [
      bestOf(found.map(([latinScore]) => latinScore)),
      bestOf(found.map(([, score]) => score)),
    ];
  }

  // 🌎 Public Methods

  /** Refuses a bad tree, asking no database. */
  public check(filtering: FilteringInput | undefined): void {
    this.readTree(filtering);
  }

  /**
   * Checks the tree, adding its text's matches to the statement. The map also joins `fields`.
   * @throws NOT_FOUND for an unknown slug, or BAD_USER_INPUT.
   */
  public async prepare(
    filtering: FilteringInput | undefined,
    binder: QuerySqlBinder,
    fields: readonly string[] = [],
  ): Promise<DictionaryFilter> {
    const reading = this.readTree(filtering);
    const { filter } = reading;
    const relations = await this.relationsOf(reading, binder);
    const noScore = "cast(null as double precision)";
    // The map sorts by the score, which is compiled over the map.
    const map = this.mapService.mapOf(
      [...reading.fields, ...fields],
      relations,
      () => score,
    );
    const context = { binder, isAlternative: false, map, relations };
    const [latinScore, score] = (filter &&
      (await this.scoresOf(filter, context))) ?? [noScore, noScore];

    return { filter, latinScore, map, score };
  }
}
