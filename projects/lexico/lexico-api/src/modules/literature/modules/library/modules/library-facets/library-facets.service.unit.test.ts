import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { QueryPathsService, QueryPropertiesService } from "@codebase/interface";
import {
  QuerySqlBinder,
  type QuerySqlGroupingQuery,
  QuerySqlGroupingService,
  type QuerySqlMap,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { QueryErrorsService } from "../../../../../queries/modules/query-errors/query-errors.service";
import {
  LIBRARY_METRICS,
  LIBRARY_ROW_DEFAULTS,
} from "../library-attributes/library-attributes.constants";
import { LibraryRequestsService } from "../library-requests/library-requests.service";

import { LIBRARY_FACET_METRICS } from "./library-facets.constants";
import { LibraryFacetsService } from "./library-facets.service";

import type {
  LibraryCompiler,
  LibraryRequest,
} from "../library-requests/library-requests.types";
import type { LibraryFacetRow } from "./library-facets.types";

const INPUT = { pagination: { page: 3, size: 5 } };

const REQUEST: LibraryRequest = {
  attributes: [
    {
      ...LIBRARY_ROW_DEFAULTS,
      name: "Author",
      properties: ["era"],
      slug: "author",
    },
    { ...LIBRARY_ROW_DEFAULTS, name: "Era", slug: "era" },
    {
      ...LIBRARY_ROW_DEFAULTS,
      name: "Livy",
      parents: [{ order: 1, slug: "author" }],
      slug: "livy",
    },
  ],
  facets: ["author"],
  filter: undefined,
  pagination: INPUT.pagination,
  path: [],
  selection: new Set(["author", "era", "word-count"]),
  sorts: [],
};

const compileFacet = vi.fn<QuerySqlGroupingService["compileFacet"]>();
const read = vi.fn<LibraryRequestsService["read"]>();
const rows = vi.fn<() => LibraryFacetRow[]>();

const PROVIDERS = [
  {
    provide: LibraryRequestsService,
    useValue: {
      read,
      run: async (compile: LibraryCompiler): Promise<unknown[]> => {
        await compile(createMock<QuerySqlMap>(), new QuerySqlBinder());

        return rows();
      },
    },
  },
  QueryErrorsService,
  QueryPathsService,
  QueryPropertiesService,
  { provide: QuerySqlGroupingService, useValue: { compileFacet } },
];

describe(LibraryFacetsService, () => {
  let service: LibraryFacetsService;

  beforeEach(async () => {
    vi.resetAllMocks();
    compileFacet.mockResolvedValue({ sort: ["slug"], sql: "select" });
    read.mockResolvedValue([REQUEST]);
    rows.mockReturnValue([]);
    ({ instance: service } = await buildTestingModule(LibraryFacetsService, {
      providers: PROVIDERS,
    }));
  });

  /** The query the shared builder was last given. */
  const compiled = (): QuerySqlGroupingQuery | undefined =>
    compileFacet.mock.lastCall?.[0];

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LibraryFacetsService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(LibraryFacetsService);
  });

  it("measures every metric the catalog lists, and no other", () => {
    expect(LIBRARY_FACET_METRICS.map(({ slug }) => slug)).toStrictEqual(
      LIBRARY_METRICS.map(({ slug }) => slug),
    );
  });

  it("measures each metric once, and only those asked for or sorted by", async () => {
    expect.hasAssertions();

    read.mockResolvedValue([
      {
        ...REQUEST,
        sorts: [
          { field: "works", order: "ascending" },
          { field: "word-count", order: "ascending" },
          { field: "count", order: "descending" },
          { field: "era", order: "descending" },
        ],
      },
    ]);
    rows.mockReturnValue([
      {
        count: 2,
        era: ["classical"],
        path: 0,
        slug: "livy",
        texts: 2,
        total: 1,
        works: 1,
      },
    ]);

    await expect(
      service.facet(INPUT, ["texts", "texts"]),
    ).resolves.toStrictEqual({
      headings: [
        {
          count: 2,
          filter: "author/livy",
          metrics: [{ slug: "texts", value: 2 }],
          name: "Livy",
          note: null,
          properties: [{ slug: "era", values: ["classical"] }],
        },
      ],
      pageInfo: { page: 3, size: 5, total: 1 },
    });
    expect(compiled()?.metrics?.map(({ slug }) => slug)).toStrictEqual([
      "texts",
      "works",
    ]);
    expect(compiled()?.page).toStrictEqual({ limit: 5, offset: 10 });
    expect(compiled()?.properties).toStrictEqual(["era"]);
    expect(compiled()?.sorting?.map(({ field }) => field)).toStrictEqual([
      "works",
      "count",
      "era",
    ]);
  });

  it("reads several paths at once, and gives each its own headings", async () => {
    expect.hasAssertions();

    const paths = [["era/classical"], ["era/imperial"]];
    const opened = ["classical", "imperial"].map((value) => [
      { field: "era", value },
    ]);
    read.mockResolvedValue(
      opened.map((path) => ({ ...REQUEST, facets: ["era", "author"], path })),
    );
    rows.mockReturnValue([{ count: 2, path: 1, slug: "livy", total: 1 }]);

    await expect(service.facetByPath(INPUT, paths)).resolves.toMatchObject([
      { headings: [], pageInfo: { page: 3, size: 5, total: 0 } },
      { headings: [{ count: 2, name: "Livy" }], pageInfo: { total: 1 } },
    ]);
    expect(read).toHaveBeenCalledWith(
      paths.map((path) => ({ ...INPUT, path })),
    );
    expect(compileFacet).toHaveBeenCalledTimes(1);
    expect(compiled()?.paths).toStrictEqual(opened);
  });

  it("leaves out a value the catalog does not name yet", async () => {
    expect.hasAssertions();

    rows.mockReturnValue([{ count: 1, path: 0, slug: "tacitus", total: 1 }]);

    await expect(service.facet(INPUT)).resolves.toMatchObject({
      headings: [],
      pageInfo: { total: 1 },
    });
  });

  it("reads nothing when no facet is left", async () => {
    expect.hasAssertions();

    read.mockResolvedValue([{ ...REQUEST, facets: [] }]);

    await expect(service.facet(INPUT)).resolves.toStrictEqual({
      headings: [],
      pageInfo: { page: 3, size: 5, total: 0 },
    });
    expect(compileFacet).not.toHaveBeenCalled();
  });

  it.each([
    [["letters"], "No metric is named letters."],
    [["livy"], "livy is not a metric."],
    [["Total words"], /./u],
    [Array.from({ length: 9 }, () => "texts"), /./u],
  ])("refuses the metrics %j", async (metrics, message) => {
    expect.hasAssertions();

    await expect(service.facet(INPUT, metrics)).rejects.toThrow(message);
  });
});
