import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PATHS_MAXIMUM_LENGTH } from "../../../query-inputs/query-inputs.constants";

import { QueryPathsService } from "./query-paths.service";

const QUERY = {
  grouping: { facets: ["body", "sign"] },
  pagination: { page: 2, size: 10 },
};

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
      [
        "the most paths",
        Array.from({ length: PATHS_MAXIMUM_LENGTH }, () => []),
      ],
      ["paths in order", [["body/mars"], ["body/sun"], ["body/mars"]]],
    ])("repeats the query for %s", (_name, paths) => {
      expect(service.queriesOf(QUERY, paths)).toStrictEqual(
        paths.map((path) => ({ ...QUERY, path })),
      );
    });

    it.each([
      ["no path", {}, [], "A query opens 1 to 32 paths."],
      [
        "too many paths",
        {},
        Array.from({ length: PATHS_MAXIMUM_LENGTH + 1 }, () => []),
        "A query opens 1 to 32 paths.",
      ],
      [
        "paths of several depths",
        {},
        [["body/mars"], ["body/mars", "sign/aries"]],
        "A query's paths must be equally deep.",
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
