import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { QueryPathsService, QueryPropertiesService } from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";
import {
  QuerySqlBinder,
  type QuerySqlMap,
  type QuerySqlPaginationQuery,
  QuerySqlPaginationService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { LIBRARY_ROW_DEFAULTS } from "../library-attributes/library-attributes.constants";
import { LibraryRequestsService } from "../library-requests/library-requests.service";
import { LibraryMapService } from "../library-requests/modules/library-map/library-map.service";

import { LibraryTextsService } from "./library-texts.service";
import { LibraryMatchingService } from "./modules/library-matching/library-matching.service";
import { LibrarySelectionService } from "./modules/library-selection/library-selection.service";

import type {
  LibraryCompiler,
  LibraryRequest,
} from "../library-requests/library-requests.types";
import type { LibraryTextsRow } from "./modules/library-selection/library-selection.types";

const INPUT = { pagination: { page: 3, size: 5 } };

const REQUEST: LibraryRequest = {
  attributes: [
    {
      ...LIBRARY_ROW_DEFAULTS,
      name: "Author",
      properties: ["author-years"],
      slug: "author",
      valueType: AttributeValueType.CATEGORY,
    },
    { ...LIBRARY_ROW_DEFAULTS, name: "Author years", slug: "author-years" },
    {
      ...LIBRARY_ROW_DEFAULTS,
      name: "Edition",
      slug: "edition",
      valueType: AttributeValueType.TEXT,
    },
    {
      ...LIBRARY_ROW_DEFAULTS,
      name: "Livy",
      parents: [{ order: 1, slug: "author" }],
      slug: "livy",
    },
  ],
  facets: [],
  filter: undefined,
  pagination: INPUT.pagination,
  path: [],
  selection: new Set(["author", "author-years", "edition"]),
  sorts: [],
};

const TERMS: Readonly<Record<string, readonly string[]>> = {
  author: ["texts.author_slug"],
  edition: ["texts.edition"],
};

const ROW: LibraryTextsRow = {
  "author-years": ["-59", "17"],
  author_0: "livy",
  edition_0: "Livy",
  path: 0,
  slug: "livy/1",
  title: "Livy 1",
  total: 7,
};

const compilePage = vi.fn<QuerySqlPaginationService["compilePage"]>();
const read = vi.fn<LibraryRequestsService["read"]>();
const rows = vi.fn<() => LibraryTextsRow[]>();

const PROVIDERS = [
  LibraryMatchingService,
  {
    provide: LibraryMapService,
    useValue: { termsOf: (slug: string) => TERMS[slug] ?? [] },
  },
  LibrarySelectionService,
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
  QueryPathsService,
  QueryPropertiesService,
  { provide: QuerySqlPaginationService, useValue: { compilePage } },
];

describe(LibraryTextsService, () => {
  let service: LibraryTextsService;

  beforeEach(async () => {
    vi.resetAllMocks();
    compilePage.mockResolvedValue({ sort: ["position"], sql: "select" });
    read.mockResolvedValue([REQUEST]);
    rows.mockReturnValue([ROW]);
    ({ instance: service } = await buildTestingModule(LibraryTextsService, {
      providers: PROVIDERS,
    }));
  });

  /** The query the shared builder was last given. */
  const compiled = (): QuerySqlPaginationQuery | undefined =>
    compilePage.mock.lastCall?.[0];

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LibraryTextsService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(LibraryTextsService);
  });

  it("answers the page the request asks for, with what it selects", async () => {
    expect.hasAssertions();

    await expect(service.texts(INPUT)).resolves.toStrictEqual({
      pageInfo: { page: 3, size: 5, total: 7 },
      texts: [
        {
          matches: [],
          properties: [
            { slug: "author", values: ["livy"] },
            { slug: "author-years", values: ["-59", "17"] },
            { slug: "edition", values: ["Livy"] },
          ],
          slug: "livy/1",
          title: "Livy 1",
        },
      ],
    });
    expect(Object.keys(compiled()?.columns ?? {})).toStrictEqual([
      "slug",
      "title",
      "author_0",
      "edition_0",
    ]);
    expect(compiled()?.properties).toStrictEqual(["author-years"]);
    expect(compiled()?.page).toStrictEqual({ limit: 5, offset: 10 });
  });

  it("sorts by attributes alone", async () => {
    expect.hasAssertions();

    read.mockResolvedValue([
      {
        ...REQUEST,
        sorts: [
          { field: "count", order: "descending" },
          { field: "total-words", order: "descending" },
          { field: "edition", order: "ascending" },
        ],
      },
    ]);
    await service.texts(INPUT);

    expect(compiled()?.sorting).toStrictEqual([
      { field: "edition", order: "ascending" },
    ]);
  });

  it("reads several paths at once, and gives each its own texts", async () => {
    expect.hasAssertions();

    const paths = [["edition/other"], ["edition/oxford"]];
    const opened = ["other", "oxford"].map((value) => [
      { field: "edition", value },
    ]);
    read.mockResolvedValue(opened.map((path) => ({ ...REQUEST, path })));
    rows.mockReturnValue([{ ...ROW, path: 1 }]);

    await expect(service.textsByPath(INPUT, paths)).resolves.toMatchObject([
      { pageInfo: { page: 3, size: 5, total: 0 }, texts: [] },
      { pageInfo: { total: 7 }, texts: [{ slug: "livy/1" }] },
    ]);
    expect(read).toHaveBeenCalledWith(
      paths.map((path) => ({ ...INPUT, path })),
    );
    expect(compilePage).toHaveBeenCalledTimes(1);
    expect(compiled()?.paths).toStrictEqual(opened);
  });

  it("answers no text for the row that only holds the total", async () => {
    expect.hasAssertions();

    rows.mockReturnValue([{ path: 0, slug: null, title: null, total: 7 }]);

    await expect(service.texts(INPUT)).resolves.toStrictEqual({
      pageInfo: { page: 3, size: 5, total: 7 },
      texts: [],
    });
  });
});
