import { describe, expect, it } from "vitest";

import { readQueryParameters } from "./query-params-read.utilities";

describe(readQueryParameters, () => {
  it("reads nothing from an empty link", () => {
    expect(readQueryParameters({})).toStrictEqual({
      filter: undefined,
      fold: undefined,
      group: undefined,
      page: undefined,
      "page.size": undefined,
      "select.columns": undefined,
      "select.metrics": undefined,
      sort: undefined,
    });
  });

  it("reads the page and its size as whole numbers of at least one, from a number or its text", () => {
    expect(readQueryParameters({ page: "3", "page.size": 250 })).toMatchObject({
      page: 3,
      "page.size": 250,
    });

    for (const bad of [0, -1, 1.5, "x", null, [2]]) {
      expect(
        readQueryParameters({ page: bad, "page.size": bad }),
      ).toMatchObject({
        page: undefined,
        "page.size": undefined,
      });
    }
  });

  it("reads the sorts as a list, or as the one an older link holds, and forgets the rest", () => {
    const sort = { direction: "asc", key: "name" };

    expect(readQueryParameters({ sort: [sort] }).sort).toStrictEqual([sort]);
    expect(readQueryParameters({ sort }).sort).toStrictEqual([sort]);
    expect(readQueryParameters({ sort: [] }).sort).toBeUndefined();
    expect(readQueryParameters({ sort: "name" }).sort).toBeUndefined();
  });

  it("reads a saved link's sort by first as a sort by start", () => {
    expect(
      readQueryParameters({ sort: [{ direction: "desc", key: "first" }] }).sort,
    ).toStrictEqual([{ direction: "desc", key: "start" }]);
  });

  it("reads a sort by a metric, an old name as its slug, and forgets a metric that is no slug", () => {
    expect(
      readQueryParameters({
        sort: [{ direction: "desc", key: "metric", metric: "SPANS" }],
      }).sort,
    ).toStrictEqual([
      { direction: "desc", key: "metric", metric: "progressive-events" },
    ]);
    expect(
      readQueryParameters({
        sort: [{ direction: "asc", key: "metric", metric: 3 }],
      }).sort?.[0]?.metric,
    ).toBeUndefined();
  });

  it("reads the table's columns as a list or as one, and none when there are none", () => {
    expect(
      readQueryParameters({ "select.columns": ["name", "start"] })[
        "select.columns"
      ],
    ).toStrictEqual(["name", "start"]);
    expect(
      readQueryParameters({ "select.columns": "name" })["select.columns"],
    ).toStrictEqual(["name"]);
    expect(
      readQueryParameters({ "select.columns": [] })["select.columns"],
    ).toBeUndefined();
    expect(
      readQueryParameters({ "select.columns": [1] })["select.columns"],
    ).toBeUndefined();
  });

  it("reads the metrics as a list or one slug, an old name as its slug, dropping what is no slug", () => {
    expect(
      readQueryParameters({
        "select.metrics": ["progressive-events", "STALE", "events"],
      })["select.metrics"],
    ).toStrictEqual(["progressive-events", "events"]);
    expect(
      readQueryParameters({ "select.metrics": "TOTAL_DURATION_MINUTES" })[
        "select.metrics"
      ],
    ).toStrictEqual(["duration"]);
    expect(
      readQueryParameters({ "select.metrics": [] })["select.metrics"],
    ).toBeUndefined();
  });

  it("reads an empty or unparsable grouping as none", () => {
    expect(readQueryParameters({ group: [] }).group).toBeUndefined();
    expect(readQueryParameters({ group: [1] }).group).toBeUndefined();
    expect(readQueryParameters({ group: "type" }).group).toBeUndefined();
  });

  it("reads the tags a grouping level picks, and forgets what is not a list of ids", () => {
    expect(
      readQueryParameters({
        group: [
          { field: "tag:type", tags: ["a", "b"] },
          { field: "tag:planet", tags: [1, 2] },
        ],
      }).group,
    ).toMatchObject([
      { field: "tag:type", tags: ["a", "b"] },
      { field: "tag:planet" },
    ]);
  });

  it("reads the folded strips in the strips' order, ignoring what it does not know", () => {
    expect(readQueryParameters({ fold: "sort,select" }).fold).toBe(
      "select,sort",
    );
    expect(readQueryParameters({ fold: "group,nope" }).fold).toBe("group");
    expect(readQueryParameters({ fold: "nope" }).fold).toBeUndefined();
    expect(readQueryParameters({ fold: 3 }).fold).toBeUndefined();
  });

  it("reads again what it read, so a written link round trips", () => {
    const search = {
      filter: { combinator: "and", id: "f", rules: [], type: "group" },
      fold: "group",
      group: [{ field: "tag:type" }],
      "select.columns": ["name"],
      "select.metrics": ["events"],
      sort: [{ direction: "asc", key: "name" }],
    };
    const read = readQueryParameters(search);

    expect(readQueryParameters({ ...read })).toStrictEqual(read);
    expect(read).toMatchObject(search);
  });

  it("ignores the retired clusters, color and hideEmpty parameters of an old link", () => {
    const read = readQueryParameters({
      clusters: true,
      color: { field: "tag:type" },
      hideEmpty: true,
    });

    expect(read).not.toHaveProperty("clusters");
    expect(read).not.toHaveProperty("color");
    expect(read).not.toHaveProperty("hideEmpty");
  });
});
