import { Inject, Injectable } from "@nestjs/common";

import { ConditionOperator } from "@codebase/interface";
import {
  type DataSource,
  InjectRepository,
  Lexeme,
  type Repository,
  Translation,
  Word,
  WordLexeme,
} from "@codebase/lexico-db";

import { DictionaryErrorsService } from "../../../dictionary-requests/modules/dictionary-errors/dictionary-errors.service";
import { MacronsService } from "../../../macrons/macrons.service";
import { SearchMatchingService } from "../../../search-matching/search-matching.service";

import {
  SIMILAR_MAXIMUM_LENGTH,
  TEXT_SOURCES,
  TEXT_STATEMENT_TIMEOUT,
} from "./dictionary-text.constants";
import { DictionaryTiersService } from "./modules/dictionary-tiers/dictionary-tiers.service";

import type {
  FilterTables,
  FilterWriter,
  PostgresStatement,
  TextComparison,
  TextMatches,
  TextSearch,
  TextSelect,
  TextSource,
} from "./dictionary-text.types";
import type { FilteringInput, FilterNodeInput } from "@codebase/interface";
import type { QuerySqlBinder } from "@codebase/persistence";

/**
 * Matches dictionary text in Postgres: a filter's searches in one statement, and enclitic hosts.
 */
@Injectable()
export class DictionaryTextService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(Lexeme)
    private readonly lexemeRepository: Repository<Lexeme>,
    @Inject(MacronsService) private readonly macronsService: MacronsService,
    @Inject(SearchMatchingService)
    private readonly matchingService: SearchMatchingService,
    private readonly dictionaryErrorsService: DictionaryErrorsService,
    private readonly dictionaryTiersService: DictionaryTiersService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Postgres SQL for `lexeme_id, enclitic` of those lemmas that are a split host, if any. */
  private compileHosts(
    filtering: FilteringInput | undefined,
    lexemeIds: string[],
  ): PostgresStatement | undefined {
    const enclitics = filtering ? this.encliticsOf(filtering.root) : [];

    if (enclitics.length === 0) return undefined;

    const { parameters, writer } = this.writer();
    const selects = enclitics.map(({ enclitic, host }) => {
      const tiers = (["lemma", "forms"] as const).map((source) =>
        this.dictionaryTiersService.literalTier(writer, source, {
          isScored: false,
          operator: ConditionOperator.IS,
          values: [host],
        }),
      );

      return `select lexeme_id, ${writer.bind(enclitic)} as enclitic from (${tiers.join(" union all ")}) as hosts`;
    });
    const sql = `select lexeme_id, enclitic from (${selects.join(" union all ")}) as split where lexeme_id = any (${writer.bind(lexemeIds)}::uuid[])`;

    return { parameters, sql };
  }

  /** The enclitics of the values that `matches` or `is similar to` compare with Latin. */
  private encliticsOf({
    and,
    condition,
    or,
  }: FilterNodeInput): { enclitic: string; host: string }[] {
    if (!condition) {
      return (and ?? or ?? []).flatMap((child) => this.encliticsOf(child));
    }

    const isLatin = TEXT_SOURCES.get(condition.field)?.some(
      (source) => source !== "translation",
    );
    if (!isLatin || !this.isScoring(condition.operator)) return [];

    return condition.values.flatMap((value) => {
      const { enclitic, host } = this.matchingService.decomposeEnclitic(
        this.toLatin(value),
      );

      return enclitic ? [{ enclitic, host }] : [];
    });
  }

  /** The schema-qualified tables, as the entities name them. */
  private filterTables(dataSource: DataSource): FilterTables {
    const path = (entity: Parameters<DataSource["getMetadata"]>[0]): string =>
      dataSource.getMetadata(entity).tablePath;

    return {
      lexemes: path(Lexeme),
      translations: path(Translation),
      wordLexemes: path(WordLexeme),
      words: path(Word),
    };
  }

  /** A score column of the matches as one comma-joined string. */
  private joinedScores(column: "latin_score" | "score"): string {
    return `string_agg(coalesce(matched.${column}::text, ''), ',')`;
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

  /** One row of a text condition's live lemmas, comma joined with any scores. */
  private matchesSelect(
    { isScored, sql }: TextSelect,
    index: number,
    lexemes: string,
  ): string {
    const live = "lexemes.deleted_at is null";
    const condition = `select ${String(index)} as condition, string_agg(lexemes.id::text, ',') as ids`;

    // Without scores a semi-join dedupes the ids, and is cheaper.
    return isScored
      ? `${condition}, ${this.joinedScores("score")} as scores, ${this.joinedScores("latin_score")} as latin_scores from (${sql}) as matched inner join ${lexemes} as lexemes on lexemes.id = matched.lexeme_id and ${live} having count(*) > 0`
      : `${condition}, null::text as scores, null::text as latin_scores from ${lexemes} as lexemes where ${live} and lexemes.id in (${sql}) having count(*) > 0`;
  }

  /**
   * Runs a Postgres text statement under `TEXT_STATEMENT_TIMEOUT`.
   * @throws a BAD_USER_INPUT error past it.
   */
  private async queryText<Rows>({
    parameters,
    sql,
  }: PostgresStatement): Promise<Rows> {
    try {
      return await this.lexemeRepository.manager.transaction(
        async (manager) => {
          await manager.query(
            `SET LOCAL statement_timeout = '${TEXT_STATEMENT_TIMEOUT}'`,
          );

          return manager.query<Rows>(sql, parameters);
        },
      );
    } catch (error) {
      // Postgres's code for a cancelled statement.
      if (error instanceof Error && "code" in error && error.code === "57014") {
        throw this.dictionaryErrorsService.badInput(
          "This search takes too long. Try longer or fewer texts.",
        );
      }
      throw error;
    }
  }

  /** The similar tier of a term long enough for an edit. */
  private similarTiers(
    writer: FilterWriter,
    source: TextSource,
    term: string,
  ): string[] {
    const edits = this.matchingService.maximumFuzzyDistance(term);

    return edits > 0 && term.length <= SIMILAR_MAXIMUM_LENGTH
      ? [
          this.dictionaryTiersService.similarTier(writer, source, {
            edits,
            term,
          }),
        ]
      : [];
  }

  /** Every select one source needs for an operator and its values. */
  private tiersOf(
    writer: FilterWriter,
    source: TextSource,
    { isScored, operator, values: queries }: TextComparison,
  ): string[] {
    const terms = [...new Set(queries.map((query) => this.toLatin(query)))];

    const isSimilar = operator === ConditionOperator.SIMILAR_TO;

    if (!isSimilar && operator !== ConditionOperator.MATCHES) {
      return [
        this.dictionaryTiersService.literalTier(writer, source, {
          isScored,
          operator,
          values: terms,
        }),
      ];
    }
    if (source === "translation") {
      return queries.flatMap((query) => {
        const term = this.toLatin(query);

        return isSimilar
          ? [
              ...this.similarTiers(writer, source, term),
              this.dictionaryTiersService.stemTier(writer, query),
            ]
          : [
              this.dictionaryTiersService.translationTier(writer, {
                query,
                term,
              }),
            ];
      });
    }

    const splits = terms.flatMap((term) => {
      const { enclitic, host } = this.matchingService.decomposeEnclitic(term);

      return enclitic ? [{ enclitic, host }] : [];
    });
    const hosts = splits.map(({ host }) => host);
    const words = [...new Set([...terms, ...hosts])];

    return [
      ...words.flatMap((term) => this.similarTiers(writer, source, term)),
      // A word under an enclitic is the word itself, not a near spelling.
      ...(isSimilar ? hosts : words).map((term) =>
        this.dictionaryTiersService.matchTier(writer, source, {
          isWhole: isSimilar,
          term,
        }),
      ),
      ...(source === "lemma"
        ? splits.map(({ enclitic, host }) =>
            this.dictionaryTiersService.encliticTier(writer, enclitic, host),
          )
        : []),
    ];
  }

  /** Text without macrons, as Latin is stored. */
  private toLatin(value: string): string {
    return this.macronsService.removeMacrons(value).trim();
  }

  /** A Postgres writer that binds values into a new list. */
  private writer(): { parameters: unknown[]; writer: FilterWriter } {
    const parameters: unknown[] = [];

    return {
      parameters,
      writer: {
        bind: (value) => {
          parameters.push(value);

          return `$${String(parameters.length)}::${Array.isArray(value) ? "text[]" : "text"}`;
        },
        tables: this.filterTables(this.lexemeRepository.manager.dataSource),
      },
    };
  }

  // 🌎 Public Methods

  /** The enclitic of each of those lemmas that is a split host. */
  public async hostsOf(
    filtering: FilteringInput | undefined,
    lexemeIds: string[],
  ): Promise<Map<string, string>> {
    const statement = this.compileHosts(filtering, lexemeIds);

    if (!statement) return new Map();

    const rows =
      await this.queryText<{ enclitic: string; lexeme_id: string }[]>(
        statement,
      );

    return new Map(rows.map((row) => [row.lexeme_id, row.enclitic] as const));
  }

  /** Whether an operator ranks what it matches. */
  public isScoring(operator: ConditionOperator): boolean {
    return (
      operator === ConditionOperator.MATCHES ||
      operator === ConditionOperator.SIMILAR_TO
    );
  }

  /** A text condition's values as searched, each once, blanks dropped. */
  public queriesOf(values: readonly string[]): string[] {
    if (values.some((value) => value.includes("\0"))) {
      throw this.dictionaryErrorsService.badInput(
        "A filter value holds a null character.",
      );
    }

    return [
      ...new Set(values.map((value) => value.trim().toLowerCase())),
    ].filter((value) => this.toLatin(value) !== "");
  }

  /** A relation of each search's matches, equal ones asked once, in one statement. */
  public async relationsOf(
    searches: readonly TextSearch[],
    binder: QuerySqlBinder,
  ): Promise<string[]> {
    const { parameters, writer } = this.writer();
    const texts: TextSelect[] = [];
    const places = new Map<string, number | undefined>();
    const found = searches.map((search) => {
      const { isScored, operator, sources, values } = search;
      const key = JSON.stringify([sources, operator, values, isScored]);

      if (!places.has(key)) {
        const tiers = sources.flatMap((source) =>
          this.tiersOf(writer, source, search),
        );
        const union = tiers.map((tier) => `(${tier})`).join(" union all ");
        // Without a ranking every score is null, so only ids are needed.
        const sql = isScored
          ? `select lexeme_id, max(score) as score, max(latin_score) as latin_score from (${union}) as tiers group by lexeme_id`
          : `select lexeme_id from (${union}) as tiers`;
        places.set(
          key,
          tiers.length === 0 ? undefined : texts.push({ isScored, sql }) - 1,
        );
      }

      return places.get(key) ?? -1;
    });

    const selects = texts.map((text, index) =>
      this.matchesSelect(text, index, writer.tables.lexemes),
    );
    const rows =
      texts.length === 0
        ? []
        : await this.queryText<TextMatches[]>({
            parameters,
            sql: selects.join(" union all "),
          });
    const matched = new Map(rows.map((row) => [row.condition, row]));

    return found.map((place) =>
      binder.with(this.matchedSelect(matched.get(place), binder)),
    );
  }
}
