import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PATHS_MAXIMUM_LENGTH } from "../../../query-inputs/query-inputs.constants";

import { QueryPathsService } from "./query-paths.service";

const QUERY = {
  grouping: { facets: ["body", "sign"] },
  pagination: { page: 2, size: 10 },
};

/** So many paths, each of its own body. */
const bodyPaths = (length: number): string[][] =>
  Array.from({ length }, (_, at) => [`body/${String(at)}`]);

describe(QueryPathsService, () => {
  let service: QueryPathsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(QueryPathsService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(QueryPathsService);

    expect(instance).toBeInstanceOf(QueryPathsService);
  });

  describe("queriesOf", () => {
    it.each([
      ["one path", [["body/mars"]]],
      ["the unopened path", [[]]],
      ["the most paths", bodyPaths(PATHS_MAXIMUM_LENGTH)],
      ["paths in order", [["body/sun"], ["body/mars"], ["body/moon"]]],
    ])("repeats the query for %s", (_name, paths) => {
      expect(service.queriesOf(QUERY, paths)).toStrictEqual(
        paths.map((path) => ({ ...QUERY, path })),
      );
    });

    it.each([
      ["the most paths of a shared page", PATHS_MAXIMUM_LENGTH, 100],
      ["fewer paths of a larger page", 3, 1000],
      ["one path of any page", 1, 10_000],
    ])("takes %s", (_name, count, size) => {
      const query = { ...QUERY, pagination: { page: 1, size } };

      expect(service.queriesOf(query, bodyPaths(count))).toHaveLength(count);
    });

    it.each([
      ["no path", {}, [], "A query opens 1 to 32 paths."],
      [
        "too many paths",
        {},
        bodyPaths(PATHS_MAXIMUM_LENGTH + 1),
        "A query opens 1 to 32 paths.",
      ],
      [
        "paths of several depths",
        {},
        [["body/mars"], ["body/mars", "sign/aries"]],
        "A query's paths must be equally deep.",
      ],
      [
        "a path twice",
        {},
        [["body/mars"], ["body/sun"], ["body/mars"]],
        "A query's paths must differ.",
      ],
      ["the unopened path twice", {}, [[], []], "A query's paths must differ."],
      [
        "more rows than one query answers",
        { pagination: { page: 1, size: 101 } },
        bodyPaths(PATHS_MAXIMUM_LENGTH),
        "A query of several paths answers at most 3200 rows, their number times the page's size.",
      ],
      [
        "a path beside them",
        { path: ["body/sun"] },
        [["body/mars"]],
        "A query takes its path or paths, not both.",
      ],
    ])("refuses %s", (_name, opened, paths, message) => {
      expect(() => service.queriesOf({ ...QUERY, ...opened }, paths)).toThrow(
        expect.objectContaining({
          extensions: { code: "BAD_USER_INPUT" },
          message,
        }),
      );
    });
  });

  describe("rowsOf", () => {
    it("gives each path its rows, in order", () => {
      const rows = [
        { id: "a", path: 0 },
        { id: "b", path: 0 },
        { id: "a", path: 2 },
      ];

      expect(service.rowsOf(rows, 3)).toStrictEqual([
        [rows[0], rows[1]],
        [],
        [rows[2]],
      ]);
    });
  });

  describe("firstOf", () => {
    it("is the first part", () => {
      expect(service.firstOf(["first", "second"])).toBe("first");
    });

    it("refuses no part", () => {
      expect(() => service.firstOf([])).toThrow(
        new RangeError("A query opens no path."),
      );
    });
  });
});
