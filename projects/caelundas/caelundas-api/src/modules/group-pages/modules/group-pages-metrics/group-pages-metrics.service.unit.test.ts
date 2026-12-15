import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { GroupPagesMetricsService } from "./group-pages-metrics.service";

import type { GroupNode } from "../../../grouping/grouping.types";
import type { MetricGroupEntity } from "../../../metrics/modules/results/metric-group.entities";
import type { GraphQLData } from "@codebase/interface";

/** A metric group, a preview or not, with the groups beneath it. */
function toGroup(
  id: string,
  children: GraphQLData<MetricGroupEntity>[] = [],
  isPreview = false,
): GraphQLData<MetricGroupEntity> {
  return {
    children,
    id,
    isPreview,
    key: id,
    label: id,
    level: 0,
    path: null,
    rank: id,
    values: [],
  };
}

/** A group of one event, left out, with the groups beneath it. */
function toNode(id: string, children: GroupNode[] = []): GroupNode {
  return {
    children,
    count: 1,
    events: [],
    hasChildren: children.length > 0,
    id,
    key: id,
    label: id,
    level: 0,
    rank: id,
  };
}

describe(GroupPagesMetricsService, () => {
  let service: GroupPagesMetricsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      GroupPagesMetricsService,
    ));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GroupPagesMetricsService);

    expect(instance).toBeInstanceOf(GroupPagesMetricsService);
  });

  it("indexes every group by id through every level", () => {
    expect.hasAssertions();

    const index = service.valuesById([
      toGroup("a", [toGroup("a/1:b")]),
      toGroup("c"),
    ]);

    expect([...index.keys()]).toStrictEqual(["a", "a/1:b", "c"]);
  });

  it("adds a group the events lack after the one before it, with no events", () => {
    expect.hasAssertions();

    const merged = service.joinMetricGroups(
      [toNode("a"), toNode("c")],
      [toGroup("a"), toGroup("b", [toGroup("b/1:x")]), toGroup("c")],
    );

    expect(merged.map(({ id }) => id)).toStrictEqual(["a", "b", "c"]);
    expect(merged[1]).toMatchObject({
      count: 0,
      events: [],
      hasChildren: true,
    });
    expect(merged[1]?.children.map(({ id }) => id)).toStrictEqual(["b/1:x"]);
  });

  it("puts a group that comes first among the metrics' groups first, and merges beneath a shared group", () => {
    expect.hasAssertions();

    const merged = service.joinMetricGroups(
      [toNode("b", [toNode("b/1:y")])],
      [toGroup("a"), toGroup("b", [toGroup("b/1:x")])],
    );

    expect(merged.map(({ id }) => id)).toStrictEqual(["a", "b"]);
    expect(merged[1]?.children.map(({ id }) => id)).toStrictEqual([
      "b/1:x",
      "b/1:y",
    ]);
  });

  it("gives an added group an empty rank when the metrics leave its rank null", () => {
    expect.hasAssertions();

    const merged = service.joinMetricGroups(
      [toNode("a")],
      [toGroup("a"), { ...toGroup("b"), rank: null }],
    );

    expect(merged[1]).toMatchObject({ id: "b", rank: "" });
  });

  it("leaves previews out of the tree", () => {
    expect.hasAssertions();

    const merged = service.joinMetricGroups(
      [toNode("a")],
      [toGroup("a", [toGroup("a/1:p", [], true)])],
    );

    expect(merged[0]?.children).toStrictEqual([]);
  });
});
