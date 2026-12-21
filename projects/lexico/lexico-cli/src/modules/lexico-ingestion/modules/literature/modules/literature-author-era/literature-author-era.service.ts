import { setTimeout as sleep } from "node:timers/promises";

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import _ from "lodash";
import { IsNull, Not } from "typeorm";

import { Author, type AuthorEra, Text } from "@codebase/lexico-db";
import { LoggerService } from "@codebase/observability";

import {
  CATALOGUE_IDENTIFIER_PATTERN,
  ERA_BOUNDARIES,
  FALLBACK_AUTHOR_YEARS,
  WIKIDATA_MAX_ATTEMPTS,
  WIKIDATA_MAXIMUM_BACKOFF_MILLISECONDS,
  WIKIDATA_QUERY_URL,
  WIKIDATA_REQUEST_DELAY_MILLISECONDS,
  WIKIDATA_TIMEOUT_MILLISECONDS,
  WIKIDATA_USER_AGENT,
  wikidataResponseSchema,
} from "../../literature.constants";

import type { AuthorYears, WikidataField } from "../../literature.types";
import type { Repository } from "typeorm";

/** Dates each author from the source, Wikidata or a committed table, and derives its era. */
@Injectable()
export class LiteratureAuthorEraService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Author)
    private readonly authorRepository: Repository<Author>,
    @InjectRepository(Text)
    private readonly textRepository: Repository<Text>,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(LiteratureAuthorEraService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Waits as long as Wikidata's Retry-After header asks, else doubles the request delay for each
   * try, never longer than the cap.
   */
  private backoffMilliseconds(
    retryAfter: null | string,
    attempt: number,
  ): number {
    const asked = Number(retryAfter) * 1000;
    const wait =
      retryAfter !== null && asked >= 0
        ? asked
        : WIKIDATA_REQUEST_DELAY_MILLISECONDS * 2 ** (attempt - 1);
    return Math.min(wait, WIKIDATA_MAXIMUM_BACKOFF_MILLISECONDS);
  }

  /** The earliest usable year among a field's values in every row. */
  private earliestYear(
    rows: Partial<Record<WikidataField, undefined | { value: string }>>[],
    field: "birth" | "death" | "floruit",
  ): number | undefined {
    const years = rows
      .map((row) =>
        this.parseWikidataYear(
          row[field]?.value,
          row[`${field}Precision`]?.value,
        ),
      )
      .filter((year) => year !== undefined);
    return years.length > 0 ? Math.min(...years) : undefined;
  }

  /** Fetches a Wikidata query, waiting and trying again while it answers 429, up to a cap. */
  private async fetchWikidata(url: string): Promise<Response> {
    for (let attempt = 1; ; attempt++) {
      const response = await fetch(url, {
        headers: { "User-Agent": WIKIDATA_USER_AGENT },
        signal: AbortSignal.timeout(WIKIDATA_TIMEOUT_MILLISECONDS),
      });
      if (response.status !== 429 || attempt >= WIKIDATA_MAX_ATTEMPTS)
        return response;
      await sleep(
        this.backoffMilliseconds(response.headers.get("Retry-After"), attempt),
      );
    }
  }

  /** Finds the catalogue folder of one of the author's texts, such as `phi0959`. */
  private async findCatalogueIdentifier(
    author: Author,
  ): Promise<string | undefined> {
    const text = await this.textRepository.findOne({
      select: { id: true, metadata: true },
      where: { author: { id: author.id }, metadata: Not(IsNull()) },
    });
    const sourceUrl = text?.metadata?.["source_url"];
    return typeof sourceUrl === "string"
      ? CATALOGUE_IDENTIFIER_PATTERN.exec(sourceUrl)?.[1]
      : undefined;
  }

  /** Looks the author up on Wikidata by PHI number; a failure is logged and skipped. */
  private async lookupAuthor(author: Author): Promise<AuthorYears | undefined> {
    const identifier = await this.findCatalogueIdentifier(author);
    if (!identifier?.startsWith("phi")) return undefined;
    try {
      await sleep(WIKIDATA_REQUEST_DELAY_MILLISECONDS);
      // Wikidata stores the PHI number without its leading zeros.
      return await this.queryWikidata(String(Number(identifier.slice(3))));
    } catch (error) {
      this.logger.warn(
        "📅 Failed looking up an author on Wikidata",
        undefined,
        {
          reason: error instanceof Error ? error.message : String(error),
          slug: author.slug,
        },
      );
      return undefined;
    }
  }

  /** Reads a Wikidata date as a year, negative for BCE; coarser dates name none, and 31 December counts toward the next year. */
  private parseWikidataYear(
    value: string | undefined,
    precision: string | undefined,
  ): number | undefined {
    const match = value ? /^(-?\d+)-(\d{2})-(\d{2})/.exec(value) : null;
    if (!match || (precision !== undefined && Number(precision) < 9))
      return undefined;
    const isYearEnd = match[2] === "12" && match[3] === "31";
    const year = Number(match[1]) + (isYearEnd ? 1 : 0);
    return year <= 0 ? year - 1 : year;
  }

  /** Takes an author's earliest Wikidata birth and death, else the earliest floruit if they are missing or contradict; a lone one is ignored. */
  private pickWikidataYears(
    rows: Partial<Record<WikidataField, undefined | { value: string }>>[],
  ): AuthorYears | undefined {
    const birth = this.earliestYear(rows, "birth");
    const death = this.earliestYear(rows, "death");
    if (birth !== undefined && death !== undefined && birth <= death)
      return { endYear: death, startYear: birth };
    const floruit = this.earliestYear(rows, "floruit");
    return floruit === undefined
      ? undefined
      : { endYear: floruit, startYear: floruit };
  }

  /** Asks Wikidata for the years of the author with this PHI number; nothing if it has none. */
  private async queryWikidata(
    phiNumber: string,
  ): Promise<AuthorYears | undefined> {
    const query = [
      "SELECT ?birth ?birthPrecision ?death ?deathPrecision ?floruit ?floruitPrecision WHERE {",
      `?a wdt:P6941 "${phiNumber}" .`,
      "OPTIONAL { ?a p:P569/psv:P569 ?bv . ?bv wikibase:timeValue ?birth ; wikibase:timePrecision ?birthPrecision }",
      "OPTIONAL { ?a p:P570/psv:P570 ?dv . ?dv wikibase:timeValue ?death ; wikibase:timePrecision ?deathPrecision }",
      "OPTIONAL { ?a p:P1317/psv:P1317 ?fv . ?fv wikibase:timeValue ?floruit ; wikibase:timePrecision ?floruitPrecision }",
      "}",
    ].join(" ");
    const response = await this.fetchWikidata(
      `${WIKIDATA_QUERY_URL}?format=json&query=${encodeURIComponent(query)}`,
    );
    if (!response.ok) throw new Error(`Wikidata answered ${response.status}`);
    const { results } = wikidataResponseSchema.parse(await response.json());
    return this.pickWikidataYears(results.bindings);
  }

  /** Keeps the years the source gave, else Wikidata's, else the committed table's. */
  private async resolveYears(author: Author): Promise<Partial<AuthorYears>> {
    const given: Partial<AuthorYears> = {};
    if (typeof author.endYear === "number") given.endYear = author.endYear;
    if (typeof author.startYear === "number")
      given.startYear = author.startYear;
    if (Object.keys(given).length > 0) return given;
    const fallback = FALLBACK_AUTHOR_YEARS[author.slug];
    return (
      (await this.lookupAuthor(author)) ??
      (fallback ? { endYear: fallback[1], startYear: fallback[0] } : given)
    );
  }

  // 🌎 Public Methods

  /** Dates each author that has no years, then derives every dated author's era. */
  public async dateAuthors(): Promise<void> {
    const undated: string[] = [];
    for (const author of await this.authorRepository.find()) {
      const years = await this.resolveYears(author);
      const era = this.deriveEra(years.startYear, years.endYear);
      if (era)
        await this.authorRepository.update(
          { id: author.id },
          { ...years, era },
        );
      else undated.push(author.slug);
    }
    if (undated.length > 0)
      this.logger.warn("📅 Left authors without dates", undefined, {
        authors: undated,
      });
  }

  /**
   * Places an author in the era their years' midpoint falls in; no years, no era.
   */
  public deriveEra(
    startYear?: null | number,
    endYear?: null | number,
  ): AuthorEra | undefined {
    const years = [startYear, endYear].filter(
      (year) => typeof year === "number",
    );
    if (years.length === 0) return undefined;
    const midpoint = _.mean(years);
    return ERA_BOUNDARIES.findLast((boundary) => midpoint >= boundary.from)
      ?.era;
  }
}
