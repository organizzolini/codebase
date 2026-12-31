import { beforeAll, describe, expect, it } from "vitest";

import { QueryPropertiesService } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { LIBRARY_ROW_DEFAULTS } from "../../../library-attributes/library-attributes.constants";
import { LibraryMapService } from "../../../library-requests/modules/library-map/library-map.service";

import { LibrarySelectionService } from "./library-selection.service";

import type { LibraryRequest } from "../../../library-requests/library-requests.types";

const TERMS: Readonly<Record<string, readonly string[]>> = {
  author: ["texts.author_slug"],
  "inscription-years": ["texts.start_year", "texts.end_year"],
  province: ["texts.province_slug"],
};

const PROVIDERS = [
  {
    provide: LibraryMapService,
    useValue: { termsOf: (slug: string) => TERMS[slug] ?? [] },
  },
  QueryPropertiesService,
];

const ATTRIBUTES: LibraryRequest["attributes"] = [
  {
    ...LIBRARY_ROW_DEFAULTS,
    name: "Author",
    properties: ["author-years"],
    slug: "author",
  },
  { ...LIBRARY_ROW_DEFAULTS, name: "Author years", slug: "author-years" },
  { ...LIBRARY_ROW_DEFAULTS, name: "Province", slug: "province" },
];

const SHOWN = ["author", "author-years", "inscription-years", "province"];

describe(LibrarySelectionService, () => {
  let service: LibrarySelectionService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(LibrarySelectionService, {
      providers: PROVIDERS,
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LibrarySelectionService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(LibrarySelectionService);
  });

  it("reads a text's own columns, and a property from its entity", () => {
    expect.hasAssertions();

    const { columns, properties } = service.columnsOf(SHOWN);

    expect(Object.keys(columns ?? {})).toStrictEqual([
      "slug",
      "title",
      "author_0",
      "inscription-years_0",
      "inscription-years_1",
      "province_0",
    ]);
    expect(properties).toStrictEqual(["author-years"]);
  });

  it("writes values as filters do: open years empty, and none unknown", () => {
    expect.hasAssertions();

    expect(
      service.propertiesOf(
        {
          "author-years": ["-59", "17"],
          author_0: "livy",
          "inscription-years_0": 50,
          "inscription-years_1": null,
          path: 0,
          province_0: null,
          slug: "livy/1",
          title: "Livy 1",
          total: 1,
        },
        SHOWN,
      ),
    ).toStrictEqual([
      { slug: "author", values: ["livy"] },
      { slug: "author-years", values: ["-59", "17"] },
      { slug: "inscription-years", values: ["50", ""] },
      { slug: "province", values: [] },
    ]);
  });

  it.each([
    [[], SHOWN],
    [["author"], ["inscription-years", "province"]],
    // A province has no properties, so its heading shows none.
    [["province"], SHOWN],
  ])("leaves out what the headings of %j show", (fields, expected) => {
    expect.hasAssertions();

    expect(
      service.shownOf({
        attributes: ATTRIBUTES,
        path: fields.map((field) => ({ field, value: "livy" })),
        selection: new Set(SHOWN),
      }),
    ).toStrictEqual(expected);
  });
});
