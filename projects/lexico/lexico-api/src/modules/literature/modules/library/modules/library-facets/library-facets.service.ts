import { Inject, Injectable } from "@nestjs/common";

import {
  metricsSchema,
  QueryPathsService,
  QueryPropertiesService,
} from "@codebase/interface";
import {
  QUERY_SQL_OTHER,
  QuerySqlGroupingService,
} from "@codebase/persistence";

import { QueryErrorsService } from "../../../../../queries/modules/query-errors/query-errors.service";
import { LibraryRequestsService } from "../library-requests/library-requests.service";

import { LIBRARY_FACET_METRICS } from "./library-facets.constants";

import type { LibraryRequest } from "../library-requests/library-requests.types";
import type { LibraryFacetRow } from "./library-facets.types";
import type {
  FacetPage,
  GraphQLData,
  Heading,
  QueryInput,
} from "@codebase/interface";

/**
 * Groups the texts a query matches under the next facet's headings, in one
 * DuckDB statement over the copies.
 */
@Injectable()
export class LibraryFacetsService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LibraryRequestsService)
    private readonly libraryRequestsService: LibraryRequestsService,
    @Inject(QueryErrorsService)
    private readonly queryErrorsService: QueryErrorsService,
    private readonly queryPathsService: QueryPathsService,
    private readonly queryPropertiesService: QueryPropertiesService,
    private readonly querySqlGroupingService: QuerySqlGroupingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The properties and sorts that belong to the facet opened. */
  private fixedBy(
    facet: string,
    { attributes, facets, path, selection, sorts }: LibraryRequest,
  ): Pick<LibraryRequest, "sorts"> & { properties: string[] } {
    /** Whether this is the outermost facet that fixes an attribute. */
    const isFixed = (slug: string): boolean =>
      this.queryPropertiesService.facetOf(slug, facets, attributes) ===
      path.length;

    return {
      properties: [...selection].filter(
        (slug) => slug !== facet && isFixed(slug),
      ),
      // Any other sort orders another facet, or the texts.
      sorts: sorts.filter(
        ({ field }) =>
          field === "count" ||
          LIBRARY_FACET_METRICS.some(({ slug }) => slug === field) ||
          isFixed(field),
      ),
    };
  }

  /** The rows as headings, named as the catalog names their values. */
  private headingsOf(
    rows: readonly LibraryFacetRow[],
    facet: string,
    {
      attributes,
      metrics,
      properties,
    }: Pick<LibraryRequest, "attributes"> & {
      metrics: readonly string[];
      properties: readonly string[];
    },
  ): GraphQLData<Heading>[] {
    const labels = new Map(
      attributes
        .filter(({ parents }) => parents.some(({ slug }) => slug === facet))
        .map(({ name, note, slug }) => [slug, { name, note: note || null }]),
    ).set(QUERY_SQL_OTHER, { name: "Other", note: null });

    return rows.flatMap((row) => {
      const label = labels.get(row.slug ?? "");

      // A value newer than the catalog read has no name yet.
      return label && row.slug !== null
        ? [
            {
              ...label,
              count: Number(row.count),
              filter: `${facet}/${row.slug}`,
              metrics: metrics.map((slug) => {
                const value = row[slug];

                return {
                  slug,
                  value: typeof value === "number" ? value : null,
                };
              }),
              properties: this.propertiesOf(row, properties),
            },
          ]
        : [];
    });
  }

  /** The metrics asked for, each once. @throws as `facet` does. */
  private metricsOf(
    slugs: readonly string[],
    { attributes }: Pick<LibraryRequest, "attributes">,
  ): string[] {
    const parsed = metricsSchema.safeParse(slugs);
    if (!parsed.success) {
      throw this.queryErrorsService.badInput(
        parsed.error.issues.map(({ message }) => message).join(" "),
      );
    }
    const unknown = parsed.data.find((slug) =>
      LIBRARY_FACET_METRICS.every((metric) => metric.slug !== slug),
    );
    if (unknown !== undefined) {
      throw this.queryErrorsService.refusalOf(
        unknown,
        `${unknown} is not a metric.`,
        {
          attributes,
          missing: this.queryErrorsService.notFound("metric", unknown),
        },
      );
    }

    return [...new Set(parsed.data)];
  }

  /** A page for each query, alike but for their paths. */
  private async pagesOf(
    inputs: readonly GraphQLData<QueryInput>[],
    metricSlugs: readonly string[],
  ): Promise<GraphQLData<FacetPage>[]> {
    const requests = await this.libraryRequestsService.read(inputs);
    const request = this.queryPathsService.firstOf(requests);
    const { attributes, facets, pagination, path } = request;
    const metrics = this.metricsOf(metricSlugs, request);
    const facet = facets[path.length];

    if (facet === undefined) {
      return requests.map(() => ({
        headings: [],
        pageInfo: { ...pagination, total: 0 },
      }));
    }

    const { properties, sorts } = this.fixedBy(facet, request);
    const rows = await this.rowsOf(
      facet,
      { ...request, sorts },
      {
        metrics,
        properties,
        requests,
      },
    );

    return this.queryPathsService.rowsOf(rows, requests.length).map((own) => ({
      headings: this.headingsOf(own, facet, {
        attributes,
        metrics,
        properties,
      }),
      pageInfo: { ...pagination, total: own[0]?.total ?? 0 },
    }));
  }

  /** A row's properties, null for one that stands for nothing. */
  private propertiesOf(
    row: LibraryFacetRow,
    slugs: readonly string[],
  ): GraphQLData<Heading>["properties"] {
    const properties = slugs.flatMap((slug) => {
      const values = row[slug];

      return Array.isArray(values) ? [{ slug, values }] : [];
    });

    return properties.length === 0 ? null : properties;
  }

  /** A page of one facet's headings for each path, from one statement. */
  private async rowsOf(
    facet: string,
    { filter, pagination, sorts }: LibraryRequest,
    {
      metrics,
      properties,
      requests,
    }: {
      metrics: readonly string[];
      properties: readonly string[];
      requests: readonly LibraryRequest[];
    },
  ): Promise<LibraryFacetRow[]> {
    // A metric only sorted by is measured too, and not answered.
    const measured = new Set([...metrics, ...sorts.map(({ field }) => field)]);

    return this.libraryRequestsService.run<LibraryFacetRow>(
      async (map, binder) =>
        this.querySqlGroupingService.compileFacet(
          {
            field: facet,
            filter,
            metrics: LIBRARY_FACET_METRICS.filter(({ slug }) =>
              measured.has(slug),
            ),
            page: {
              limit: pagination.size,
              offset: (pagination.page - 1) * pagination.size,
            },
            paths: requests.map(({ path }) => path),
            properties,
            sorting: sorts,
          },
          map,
          binder,
        ),
    );
  }

  // 🌎 Public Methods

  /**
   * A page of the headings the path opens.
   * @throws NOT_FOUND for an unknown slug, or BAD_USER_INPUT.
   */
  public async facet(
    input: GraphQLData<QueryInput>,
    metricSlugs: readonly string[] = [],
  ): Promise<GraphQLData<FacetPage>> {
    return this.queryPathsService.firstOf(
      await this.pagesOf([input], metricSlugs),
    );
  }

  /**
   * What `facet` answers for each path, all from one statement.
   * @throws as `facet` does, or BAD_USER_INPUT for bad paths.
   */
  public async facetByPath(
    input: GraphQLData<QueryInput>,
    paths: readonly (readonly string[])[],
    metricSlugs: readonly string[] = [],
  ): Promise<GraphQLData<FacetPage>[]> {
    return this.pagesOf(
      this.queryPathsService.queriesOf(input, paths),
      metricSlugs,
    );
  }
}
