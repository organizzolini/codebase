import { Inject, Injectable } from "@nestjs/common";
import { GraphQLError } from "graphql";

import { ConditionOperator } from "@codebase/interface";
import { InjectRepository, Lexeme, type Repository } from "@codebase/lexico-db";

import { DICTIONARY_ATTRIBUTES } from "../catalog/catalog.constants";
import { CatalogService } from "../catalog/catalog.service";
import { MeaningService } from "../meaning/meaning.service";
import { MacronsService } from "../search/modules/macrons/macrons.service";
import { SearchMatchingService } from "../search/modules/search-matching/search-matching.service";

import {
  DICTIONARY_EXPRESSIONS,
  NO_SCORES,
  SIMILAR_MAXIMUM_LENGTH,
  TEXT_SOURCES,
  TEXT_STATEMENT_TIMEOUT,
} from "./dictionary-filter-sql.constants";
import {
  analyticalList,
  encliticTier,
  filterTables,
  joinedScores,
  literalTier,
  matchedRelation,
  matchTier,
  notFound,
  similarTier,
  textRelation,
  translationTier,
} from "./dictionary-filter-sql.utilities";

import type {
  CompiledFilter,
  DictionaryJoin,
  FilterCompilation,
  FilterWriter,
  TextMatches,
  TextSelect,
  TextSource,
} from "./dictionary-filter-sql.types";
import type { FilteringInput, FilterNodeInput } from "@codebase/interface";

/**
 * Compiles a dictionary filter tree into a DuckDB select of the matched lemmas, Postgres matching its text.
 */
@Injectable()
export class DictionaryFilterSqlService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(Lexeme)
    private readonly lexemeRepository: Repository<Lexeme>,
    @Inject(CatalogService) private readonly catalogService: CatalogService,
    @Inject(MacronsService) private readonly macronsService: MacronsService,
    @Inject(SearchMatchingService)
    private readonly matchingService: SearchMatchingService,
    @Inject(MeaningService) private readonly meaningService: MeaningService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** An error that blames the query. */
  private badInput(message: string): GraphQLError {
    return new GraphQLError(message, {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }

  /** A tree compiled as far as it goes without Postgres, refusing a bad one. */
  private build(filtering: FilteringInput | undefined): {
    bound: unknown[];
    compilation: FilterCompilation;
    matched: string | undefined;
  } {
    const { parameters: bound, writer } = this.writer();
    const compilation: FilterCompilation = {
      analytical: [],
      meanings: [],
      postgres: writer,
      texts: [],
    };
    const matched = filtering && this.compileNode(compilation, filtering.root);

    return { bound, compilation, matched };
  }

  /** `and` keeps lemmas every child has, `or` any; the best score wins. */
  private combine(
    children: readonly string[],
    isEvery: boolean,
  ): string | undefined {
    if (children.length <= 1) return children[0];

    const union = children.map((child) => `(${child})`).join(" union all ");
    const having = isEvery
      ? ` having count(*) = ${String(children.length)}`
      : "";

    return `select lexeme_id, max(score) as score, max(latin_score) as latin_score from (${union}) as children group by lexeme_id${having}`;
  }

  /** One condition's lemmas, one row each, or nothing for blank values. */
  private compileCondition(
    compilation: FilterCompilation,
    { field, operator, values }: NonNullable<FilterNodeInput["condition"]>,
  ): string | undefined {
    const attribute = this.catalogService
      .catalog()
      .attributes.find(({ slug }) => slug === field);

    if (!attribute) throw notFound("attribute", field);
    if (!attribute.operators.includes(operator)) {
      throw this.badInput(`${operator} does not apply to ${field}.`);
    }

    if (operator === ConditionOperator.MEANS) {
      return this.meaningService.condition(
        compilation.meanings,
        this.queriesOf(values),
      );
    }

    const sources = TEXT_SOURCES.get(field);

    return sources
      ? this.compileText(compilation, { operator, sources, values })
      : this.compileOptions(compilation, field, values);
  }

  /** The tree's lemmas, or nothing when only blanks are left. */
  private compileNode(
    compilation: FilterCompilation,
    { and, condition, not, or }: FilterNodeInput,
  ): string | undefined {
    const children = and ?? or;

    if (children) {
      const compiled = children
        .map((child) => this.compileNode(compilation, child))
        .filter((child) => child !== undefined);

      return this.combine(compiled, Boolean(and));
    }
    if (not) {
      const child = this.compileNode(compilation, not);

      return (
        child &&
        `select lexemes.id as lexeme_id, ${NO_SCORES} from lexemes as lexemes where lexemes.deleted_at is null and not exists (select 1 from (${child}) as negated where negated.lexeme_id = lexemes.id)`
      );
    }
    if (condition) return this.compileCondition(compilation, condition);

    throw this.badInput(
      "A filter node sets none of and, or, not or condition.",
    );
  }

  /** The lemmas whose value is one of the options. */
  private compileOptions(
    { analytical }: FilterCompilation,
    field: string,
    values: readonly string[],
  ): string | undefined {
    const options = DICTIONARY_ATTRIBUTES.find(
      ({ slug }) => slug === field,
    )?.options;
    const stored = values
      .filter((value) => value.trim() !== "")
      .map((value) => {
        const option = options?.find(({ slug }) => slug === value);

        if (!option) {
          throw notFound("group or filter", `${field}/${value}`);
        }

        return option.value;
      });

    if (stored.length === 0) return undefined;

    const expression = this.expressionOf(field);

    return `select lexemes.id as lexeme_id, ${NO_SCORES} from lexemes as lexemes ${expression.joins.join(" ")} where lexemes.deleted_at is null and ${expression.value} in (select unnest(${analyticalList(analytical, stored)}))`;
  }

  /** The lemmas whose text in any source meets a value, left for Postgres to find. */
  private compileText(
    { postgres, texts }: FilterCompilation,
    {
      operator,
      sources,
      values,
    }: {
      operator: ConditionOperator;
      sources: readonly TextSource[];
      values: readonly string[];
    },
  ): string | undefined {
    const queries = this.queriesOf(values);

    if (queries.length === 0) return undefined;

    const key = JSON.stringify([sources, operator, queries]);
    const found = texts.findIndex((text) => text.key === key);

    if (found !== -1) return textRelation(found);

    const tiers = sources.flatMap((source) =>
      this.tiersOf(postgres, source, { operator, queries }),
    );

    if (tiers.length === 0) {
      return `select null::uuid as lexeme_id, ${NO_SCORES} where false`;
    }

    const union = tiers.map((tier) => `(${tier})`).join(" union all ");
    const isScored = this.isScoring(operator);
    // Without a ranking every score is null, so only ids are needed.
    const index = texts.push({
      isScored,
      key,
      sql: isScored
        ? `select lexeme_id, max(score) as score, max(latin_score) as latin_score from (${union}) as tiers group by lexeme_id`
        : `select lexeme_id from (${union}) as tiers`,
    });

    return textRelation(index - 1);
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

  /** Whether an operator ranks what it matches. */
  private isScoring(operator: ConditionOperator): boolean {
    return (
      operator === ConditionOperator.MATCHES ||
      operator === ConditionOperator.SIMILAR_TO
    );
  }

  /** What Postgres finds for every text condition, in one statement. */
  private async matchesOf(
    texts: readonly TextSelect[],
    parameters: readonly unknown[],
  ): Promise<Map<number, TextMatches>> {
    if (texts.length === 0) return new Map();

    const { lexemes } = filterTables(this.lexemeRepository.manager.dataSource);
    const live = "lexemes.deleted_at is null";
    const selects = texts.map(({ isScored, sql }, index) => {
      const condition = `select ${String(index)} as condition, string_agg(lexemes.id::text, ',') as ids`;

      // Without scores a semi-join dedupes the ids, and is cheaper.
      return isScored
        ? `${condition}, ${joinedScores("score")} as scores, ${joinedScores("latin_score")} as latin_scores from (${sql}) as matched inner join ${lexemes} as lexemes on lexemes.id = matched.lexeme_id and ${live} having count(*) > 0`
        : `${condition}, null::text as scores, null::text as latin_scores from ${lexemes} as lexemes where ${live} and lexemes.id in (${sql}) having count(*) > 0`;
    });
    const rows = await this.queryText<TextMatches[]>({
      parameters: [...parameters],
      sql: selects.join(" union all "),
    });

    return new Map(rows.map((row) => [row.condition, row]));
  }

  /** A text condition's values as searched, each once, blanks dropped. */
  private queriesOf(values: readonly string[]): string[] {
    if (values.some((value) => value.includes("\0"))) {
      throw this.badInput("A filter value holds a null character.");
    }

    return [
      ...new Set(values.map((value) => value.trim().toLowerCase())),
    ].filter((value) => this.toLatin(value) !== "");
  }

  /** The similar tier of a term long enough for an edit. */
  private similarTiers(
    writer: FilterWriter,
    source: TextSource,
    term: string,
  ): string[] {
    const edits = this.matchingService.maximumFuzzyDistance(term);

    return edits > 0 && term.length <= SIMILAR_MAXIMUM_LENGTH
      ? [similarTier(writer, source, { edits, term })]
      : [];
  }

  /** Every select one source needs for an operator and its values. */
  private tiersOf(
    writer: FilterWriter,
    source: TextSource,
    {
      operator,
      queries,
    }: { operator: ConditionOperator; queries: readonly string[] },
  ): string[] {
    const terms = [...new Set(queries.map((query) => this.toLatin(query)))];

    if (operator === ConditionOperator.SIMILAR_TO) {
      return this.withHosts(source, terms).flatMap((term) =>
        this.similarTiers(writer, source, term),
      );
    }
    if (operator !== ConditionOperator.MATCHES) {
      return [literalTier(writer, source, { operator, values: terms })];
    }
    if (source === "translation") {
      return queries.map((query) =>
        translationTier(writer, { query, term: this.toLatin(query) }),
      );
    }

    const matched = this.withHosts(source, terms).flatMap((term) => [
      matchTier(writer, source, term),
      ...this.similarTiers(writer, source, term),
    ]);
    const enclitics = terms.flatMap((term) => {
      const { enclitic, host } = this.matchingService.decomposeEnclitic(term);

      return source === "lemma" && enclitic
        ? [encliticTier(writer, enclitic, host)]
        : [];
    });

    return [...matched, ...enclitics];
  }

  /** Text without macrons, as Latin is stored. */
  private toLatin(value: string): string {
    return this.macronsService.removeMacrons(value).trim();
  }

  /** The terms, and for Latin the host each leaves without its enclitic. */
  private withHosts(source: TextSource, terms: readonly string[]): string[] {
    const hosts =
      source === "translation"
        ? []
        : terms.map(
            (term) => this.matchingService.decomposeEnclitic(term).host,
          );

    return [...new Set([...terms, ...hosts])];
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
        tables: filterTables(this.lexemeRepository.manager.dataSource),
      },
    };
  }

  // 🌎 Public Methods

  /** Refuses a bad tree, asking Postgres nothing. */
  public check(filtering: FilteringInput | undefined): void {
    this.build(filtering);
  }

  /**
   * Selects `lexeme_id, score, latin_score` in DuckDB, one row per live lemma; scores are null without a scored condition. Placeholders start at `$1`.
   */
  public async compile(
    filtering: FilteringInput | undefined,
  ): Promise<CompiledFilter> {
    const { bound, compilation, matched } = this.build(filtering);
    const { analytical: parameters } = compilation;
    const found = await this.matchesOf(compilation.texts, bound);
    const relations = compilation.texts.map(
      (_, index) =>
        `text_${String(index)} as (${matchedRelation(parameters, found.get(index))})`,
    );
    const { meanings } = compilation;
    relations.push(
      ...(await this.meaningService.relationsOf(meanings, parameters)),
    );
    const withTexts =
      relations.length > 0 ? `with ${relations.join(", ")} ` : "";
    const sql = matched
      ? `${withTexts}select lexemes.id as lexeme_id, matched.score, matched.latin_score from lexemes as lexemes inner join (${matched}) as matched on matched.lexeme_id = lexemes.id where lexemes.deleted_at is null`
      : `select lexemes.id as lexeme_id, ${NO_SCORES} from lexemes as lexemes where lexemes.deleted_at is null`;

    return { parameters, sql };
  }

  /** Postgres SQL for `lexeme_id, enclitic` of those lemmas that are a split host, if any. */
  public compileHosts(
    filtering: FilteringInput | undefined,
    lexemeIds: string[],
  ): CompiledFilter | undefined {
    const enclitics = filtering ? this.encliticsOf(filtering.root) : [];

    if (enclitics.length === 0) return undefined;

    const { parameters, writer } = this.writer();
    const selects = enclitics.map(({ enclitic, host }) => {
      const tiers = (["lemma", "forms"] as const).map((source) =>
        literalTier(writer, source, {
          operator: ConditionOperator.IS,
          values: [host],
        }),
      );

      return `select lexeme_id, ${writer.bind(enclitic)} as enclitic from (${tiers.join(" union all ")}) as hosts`;
    });
    const sql = `select lexeme_id, enclitic from (${selects.join(" union all ")}) as split where lexeme_id = any (${writer.bind(lexemeIds)}::uuid[])`;

    return { parameters, sql };
  }

  /** An attribute's value and joins in DuckDB, over a `lexemes` alias. */
  public expressionOf(slug: string): { joins: string[]; value: string } {
    const expression = DICTIONARY_EXPRESSIONS.get(slug);

    if (!expression) throw notFound("attribute", slug);

    const joins: Record<DictionaryJoin, string> = {
      inflections: `left join inflections as inflections on inflections.lexeme_id = lexemes.id`,
      ranks: `left join (select id, rank() over (order by frequency desc) as frequency_rank from lexemes where deleted_at is null) as ranks on ranks.id = lexemes.id`,
    };

    return {
      joins: expression.join ? [joins[expression.join]] : [],
      value: expression.value,
    };
  }

  /**
   * Runs a Postgres text statement under `TEXT_STATEMENT_TIMEOUT`.
   * @throws a BAD_USER_INPUT error past it.
   */
  public async queryText<Rows>({
    parameters,
    sql,
  }: CompiledFilter): Promise<Rows> {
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
        throw this.badInput(
          "This search takes too long. Try longer or fewer texts.",
        );
      }
      throw error;
    }
  }
}
