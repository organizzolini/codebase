import { Inject, Injectable } from "@nestjs/common";

import { ConditionOperator } from "@codebase/interface";
import {
  type QuerySqlBinder,
  type QuerySqlCondition,
  QuerySqlFilteringService,
  type QuerySqlMap,
  type QuerySqlNode,
} from "@codebase/persistence";

import { QueryFiltersService } from "../../../queries/modules/query-filters/query-filters.service";
import { AttributesService } from "../attributes/attributes.service";

import { DictionaryMapService } from "./modules/dictionary-map/dictionary-map.service";
import { TEXT_SOURCES } from "./modules/dictionary-text/dictionary-text.constants";
import { DictionaryTextService } from "./modules/dictionary-text/dictionary-text.service";
import { MeaningService } from "./modules/meaning/meaning.service";

import type {
  QueryCondition,
  QueryFiltering,
} from "../../../queries/queries.types";
import type {
  DictionaryFilter,
  DictionaryReading,
} from "./dictionary-filtering.types";
import type { DictionaryRelation } from "./modules/dictionary-map/dictionary-map.types";

/**
 * Readies a dictionary filter for the shared query builder: checks it, drops its blanks, and matches its text in Postgres.
 */
@Injectable()
export class DictionaryFilteringService {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(AttributesService)
    private readonly attributesService: AttributesService,
    @Inject(QueryFiltersService)
    private readonly queryFiltersService: QueryFiltersService,
    @Inject(DictionaryMapService)
    private readonly mapService: DictionaryMapService,
    @Inject(DictionaryTextService)
    private readonly textService: DictionaryTextService,
    @Inject(MeaningService) private readonly meaningService: MeaningService,
    private readonly querySqlFilteringService: QuerySqlFilteringService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Notes what a condition reads, or drops a search for nothing. */
  private noteCondition(
    condition: QueryCondition,
    isAlternative: boolean,
    reading: DictionaryReading,
  ): boolean {
    const { field, operator, values } = condition;
    const sources = TEXT_SOURCES.get(field);
    const isMeaning = operator === ConditionOperator.MEANS;

    if (sources || isMeaning) {
      const queries = this.textService.queriesOf(values);
      if (queries.length === 0) return false;

      if (isMeaning) {
        const words = this.meaningService.wordsOf(reading.wordings, queries);
        reading.meanings.set(condition, words);
      } else if (sources) {
        // Literal operators rank only against alternatives.
        const isScored = isAlternative || this.textService.isScoring(operator);
        const search = { isScored, operator, sources, values: queries };
        reading.searches.set(condition, search);
      }
    }
    reading.fields.add(field);

    return true;
  }

  /** A tree read as far as it goes without a database, refusing a bad one. */
  private readTree(filtering: QueryFiltering | undefined): DictionaryReading {
    const reading: DictionaryReading = {
      fields: new Set(),
      filter: undefined,
      meanings: new Map(),
      searches: new Map(),
      wordings: new Set(),
    };
    reading.filter = this.queryFiltersService.read(
      filtering,
      this.attributesService.findAll().attributes,
      (condition, isAlternative) =>
        this.noteCondition(condition, isAlternative, reading),
    );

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
        ? await this.querySqlFilteringService.compileFilter(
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
  public check(filtering: QueryFiltering | undefined): void {
    this.readTree(filtering);
  }

  /**
   * Checks the tree, adding its text's matches to the statement. The map also joins `fields`.
   * @throws NOT_FOUND for an unknown slug, or BAD_USER_INPUT.
   */
  public async prepare(
    filtering: QueryFiltering | undefined,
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
