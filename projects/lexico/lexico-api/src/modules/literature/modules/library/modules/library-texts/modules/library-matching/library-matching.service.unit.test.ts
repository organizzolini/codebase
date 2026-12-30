/* cspell:words Mynors mynors stanbul İstanbul */

import { beforeAll, describe, expect, it } from "vitest";

import { AttributeValueType } from "@codebase/interface/attributes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  LIBRARY_ATTRIBUTES,
  LIBRARY_ROW_DEFAULTS,
} from "../../../library-attributes/library-attributes.constants";

import { LIBRARY_SEARCHED_ATTRIBUTES } from "./library-matching.constants";
import { LibraryMatchingService } from "./library-matching.service";

import type { QuerySqlNode } from "@codebase/persistence";

/** A search, as the query bar sends it. */
const search = (...values: string[]): QuerySqlNode => ({
  condition: { field: "about-any-field", operator: "contains", values },
});

describe(LibraryMatchingService, () => {
  let service: LibraryMatchingService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(LibraryMatchingService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LibraryMatchingService);

    expect(instance).toBeInstanceOf(LibraryMatchingService);
  });

  describe("matchRangesOf", () => {
    it("finds every non-overlapping occurrence, case-insensitively", () => {
      expect.hasAssertions();

      expect(service.matchRangesOf({ title: "Ana Ana" }, "ana")).toStrictEqual([
        { end: 3, field: "title", start: 0 },
        { end: 7, field: "title", start: 4 },
      ]);
    });

    it("indexes the original value where lowercasing changes its length", () => {
      expect.hasAssertions();

      expect(
        service.matchRangesOf({ title: "İstanbul" }, "stanbul"),
      ).toStrictEqual([{ end: 8, field: "title", start: 1 }]);
    });

    it("reads regular-expression characters in a term literally", () => {
      expect.hasAssertions();

      expect(service.matchRangesOf({ title: "a.b axb" }, "a.b")).toStrictEqual([
        { end: 3, field: "title", start: 0 },
      ]);
    });

    it("returns nothing without a term or a value", () => {
      expect.hasAssertions();

      expect(service.matchRangesOf({ title: "Aeneid" }, null)).toStrictEqual(
        [],
      );
      expect(service.matchRangesOf({ title: "Aeneid" }, "")).toStrictEqual([]);
      expect(service.matchRangesOf({ title: null }, "aeneid")).toStrictEqual(
        [],
      );
    });

    it("collects the ranges of every field in field order", () => {
      expect.hasAssertions();

      expect(
        service.matchRangesOf({ editors: "Mynors", title: "Mynors" }, "mynors"),
      ).toStrictEqual([
        { end: 6, field: "editors", start: 0 },
        { end: 6, field: "title", start: 0 },
      ]);
    });
  });

  describe("matchesOf", () => {
    const attributes = [
      {
        ...LIBRARY_ROW_DEFAULTS,
        name: "Author",
        slug: "author",
        valueType: AttributeValueType.CATEGORY,
      },
      {
        ...LIBRARY_ROW_DEFAULTS,
        name: "Edition",
        slug: "edition",
        valueType: AttributeValueType.TEXT,
      },
      { ...LIBRARY_ROW_DEFAULTS, name: "Titus Livy", slug: "livy" },
    ];
    const text = {
      properties: [
        { slug: "author", values: ["livy"] },
        // As written, though a value has this slug.
        { slug: "edition", values: ["livy"] },
        // Never searched.
        { slug: "era", values: ["livy"] },
        { slug: "province", values: [] },
      ],
      title: "Livy 1",
    };

    it("marks the title, a category's name, and a text as it is", () => {
      expect.hasAssertions();

      expect(
        service.matchesOf(text, { attributes, filter: search("LIVY") }),
      ).toStrictEqual([
        { end: 4, field: "title", start: 0 },
        { end: 10, field: "author", start: 6 },
        { end: 4, field: "edition", start: 0 },
      ]);
    });

    it("marks each search of a filter once, as the filter compares it", () => {
      expect.hasAssertions();

      const title: QuerySqlNode = {
        condition: { field: "title", operator: "contains", values: ["livy"] },
      };

      expect(
        service.matchesOf(
          { properties: [], title: "Livy 1" },
          {
            attributes,
            filter: {
              and: [title, search(" 1 "), { or: [search("Iv", "1")] }],
            },
          },
        ),
      ).toStrictEqual([
        { end: 3, field: "title", start: 1 },
        { end: 6, field: "title", start: 5 },
      ]);
    });

    it("joins searches that overlap in a field, and orders the rest", () => {
      expect.hasAssertions();

      expect(
        service.matchesOf(text, {
          attributes,
          filter: { or: [search("y 1", "ivy", "liv"), search("tit", "us")] },
        }),
      ).toStrictEqual([
        { end: 6, field: "title", start: 0 },
        // These only touch.
        { end: 3, field: "author", start: 0 },
        { end: 5, field: "author", start: 3 },
        { end: 10, field: "author", start: 6 },
        { end: 4, field: "edition", start: 0 },
      ]);
    });

    it.each([undefined, { not: search("livy") }])(
      "marks nothing for the filter %j",
      (filter) => {
        expect.hasAssertions();

        expect(service.matchesOf(text, { attributes, filter })).toStrictEqual(
          [],
        );
      },
    );

    it("looks only in attributes a row can show", () => {
      expect.hasAssertions();

      expect(
        LIBRARY_ATTRIBUTES.filter(
          ({ slug, uses }) =>
            LIBRARY_SEARCHED_ATTRIBUTES.has(slug) && uses.includes("select"),
        ),
      ).toHaveLength(LIBRARY_SEARCHED_ATTRIBUTES.size);
    });
  });
});
