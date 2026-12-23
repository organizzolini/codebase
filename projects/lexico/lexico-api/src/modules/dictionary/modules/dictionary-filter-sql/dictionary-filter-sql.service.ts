import { Inject, Injectable } from "@nestjs/common";
import { GraphQLError } from "graphql";

import { ConditionOperator } from "@codebase/interface";
import {
  Inflection,
  InjectRepository,
  Lexeme,
  type Repository,
  Translation,
  Word,
  WordLexeme,
} from "@codebase/lexico-db";

import { DICTIONARY_ATTRIBUTES } from "../catalog/catalog.constants";
import { CatalogService } from "../catalog/catalog.service";
import { MacronsService } from "../search/modules/macrons/macrons.service";
import { SearchMatchingService } from "../search/modules/search-matching/search-matching.service";

import {
  DICTIONARY_EXPRESSIONS,
  SIMILAR_MAXIMUM_LENGTH,
  TEXT_SOURCES,
} from "./dictionary-filter-sql.constants";
import {
  encliticTier,
  literalTier,
  matchTier,
  similarTier,
  translationTier,
} from "./dictionary-filter-sql.utilities";

import type {
  CompiledFilter,
  DictionaryJoin,
  FilterTables,
  FilterWriter,
  TextSource,
} from "./dictionary-filter-sql.types";
import type { FilteringInput, FilterNodeInput } from "@codebase/interface";

/**
 * Compiles a dictionary filter tree into one Postgres select of the matched lemmas and their scores.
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

    return `select lexeme_id, max(score) as score from (${union}) as children group by lexeme_id${having}`;
  }

  /** One condition's lemmas, one row each, or nothing for blank values. */
  private compileCondition(
    writer: FilterWriter,
    { field, operator, values }: NonNullable<FilterNodeInput["condition"]>,
  ): string | undefined {
    const attribute = this.catalogService
      .catalog()
      .attributes.find(({ slug }) => slug === field);

    if (!attribute) throw this.notFound("attribute", field);
    if (!attribute.operators.includes(operator)) {
      throw this.badInput(`${operator} does not apply to ${field}.`);
    }

    const sources = TEXT_SOURCES.get(field);

    return sources
      ? this.compileText(writer, { operator, sources, values })
      : this.compileOptions(writer, field, values);
  }

  /** The tree's lemmas, or nothing when only blanks are left. */
  private compileNode(
    writer: FilterWriter,
    { and, condition, not, or }: FilterNodeInput,
  ): string | undefined {
    const children = and ?? or;

    if (children) {
      const compiled = children
        .map((child) => this.compileNode(writer, child))
        .filter((child) => child !== undefined);

      return this.combine(compiled, Boolean(and));
    }
    if (not) {
      const child = this.compileNode(writer, not);

      return (
        child &&
        `select lexemes.id as lexeme_id, null::numeric as score from ${writer.tables.lexemes} as lexemes where lexemes.deleted_at is null and not exists (select 1 from (${child}) as negated where negated.lexeme_id = lexemes.id)`
      );
    }
    if (condition) return this.compileCondition(writer, condition);

    throw this.badInput(
      "A filter node sets none of and, or, not or condition.",
    );
  }

  /** The lemmas whose value is one of the options. */
  private compileOptions(
    writer: FilterWriter,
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
          throw this.notFound("group or filter", `${field}/${value}`);
        }

        return option.value;
      });

    if (stored.length === 0) return undefined;

    const expression = this.expressionOf(field);

    return `select lexemes.id as lexeme_id, null::numeric as score from ${writer.tables.lexemes} as lexemes ${expression.joins.join(" ")} where lexemes.deleted_at is null and ${expression.value} = any (${writer.bind(stored)})`;
  }

  /** The lemmas whose text in any of the sources meets any value. */
  private compileText(
    writer: FilterWriter,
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
    if (values.some((value) => value.includes("\0"))) {
      throw this.badInput("A filter value holds a null character.");
    }

    const english = values
      .map((value) => value.trim().toLowerCase())
      .filter((value) => this.toLatin(value) !== "");

    if (english.length === 0) return undefined;

    const tiers = sources.flatMap((source) =>
      this.tiersOf(writer, source, { english, operator }),
    );

    if (tiers.length === 0) {
      return "select null::uuid as lexeme_id, null::numeric as score where false";
    }

    const union = tiers.map((tier) => `(${tier})`).join(" union all ");

    return `select lexeme_id, max(score) as score from (${union}) as tiers group by lexeme_id`;
  }

  /** A NOT_FOUND error naming what no catalog entry is called. */
  private notFound(kind: string, name: string): GraphQLError {
    return new GraphQLError(`No ${kind} is named ${name}.`, {
      extensions: { code: "NOT_FOUND" },
    });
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

  /** The schema-qualified tables, as the entities name them. */
  private tables(): FilterTables {
    const { dataSource } = this.lexemeRepository.manager;
    const path = (
      entity: Parameters<typeof dataSource.getMetadata>[0],
    ): string => dataSource.getMetadata(entity).tablePath;

    return {
      inflections: path(Inflection),
      lexemes: path(Lexeme),
      translations: path(Translation),
      wordLexemes: path(WordLexeme),
      words: path(Word),
    };
  }

  /** Every select one source needs for an operator and its values. */
  private tiersOf(
    writer: FilterWriter,
    source: TextSource,
    {
      english,
      operator,
    }: { english: readonly string[]; operator: ConditionOperator },
  ): string[] {
    const terms =
      source === "translation"
        ? english
        : english.map((value) => this.toLatin(value));

    if (operator === ConditionOperator.SIMILAR_TO) {
      return this.withHosts(source, terms).flatMap((term) =>
        this.similarTiers(writer, source, term),
      );
    }
    if (operator !== ConditionOperator.MATCHES) {
      return [literalTier(writer, source, { operator, values: terms })];
    }
    if (source === "translation") {
      return terms.map((term) => translationTier(writer, term));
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

  /** Text as Latin is stored: without macrons. */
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

  // 🌎 Public Methods

  /**
   * Selects `lexeme_id, score`, one row per live lemma; score is null without a scored condition. Placeholders start at `$1`.
   */
  public compile(filtering: FilteringInput | undefined): CompiledFilter {
    const parameters: unknown[] = [];
    const writer: FilterWriter = {
      bind: (value) => {
        parameters.push(value);

        return `$${String(parameters.length)}::${Array.isArray(value) ? "text[]" : "text"}`;
      },
      tables: this.tables(),
    };
    const { lexemes } = writer.tables;
    const matched = filtering && this.compileNode(writer, filtering.root);
    const sql = matched
      ? `select lexemes.id as lexeme_id, matched.score::double precision as score from ${lexemes} as lexemes inner join (${matched}) as matched on matched.lexeme_id = lexemes.id where lexemes.deleted_at is null`
      : `select lexemes.id as lexeme_id, null::double precision as score from ${lexemes} as lexemes where lexemes.deleted_at is null`;

    return { parameters, sql };
  }

  /** An attribute's value and joins, over a `lexemes` alias. */
  public expressionOf(slug: string): { joins: string[]; value: string } {
    const expression = DICTIONARY_EXPRESSIONS.get(slug);

    if (!expression) throw this.notFound("attribute", slug);

    const { inflections, lexemes } = this.tables();
    const joins: Record<DictionaryJoin, string> = {
      inflections: `left join ${inflections} as inflections on inflections.lexeme_id = lexemes.id`,
      ranks: `left join (select id, rank() over (order by frequency desc) as frequency_rank from ${lexemes} where deleted_at is null) as ranks on ranks.id = lexemes.id`,
    };

    return {
      joins: expression.join ? [joins[expression.join]] : [],
      value: expression.value,
    };
  }
}
