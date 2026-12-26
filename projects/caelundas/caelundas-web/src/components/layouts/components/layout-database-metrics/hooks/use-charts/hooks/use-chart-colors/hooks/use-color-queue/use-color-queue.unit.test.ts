import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useColorQueue } from "./use-color-queue";

import type { MetricGroup } from "../../../../../../../../../calendar-frame/events-api.types";
import type { PendingGroup } from "../../../../../../components/layout-database-charts/layout-database-charts.types";

const { queueColored, seedPending } = renderHook(() => useColorQueue()).result
  .current;

function group(id: string, change: Partial<MetricGroup> = {}): MetricGroup {
  return {
    id,
    key: id,
    label: id,
    level: 0,
    path: null,
    rank: null,
    values: [],
    ...change,
  };
}

function queued(parent: MetricGroup): PendingGroup[] {
  const pending: PendingGroup[] = [];

  queueColored(pending, parent, { depth: 1, parent: undefined });

  return pending.toReversed();
}

describe(useColorQueue, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useColorQueue());

    expect(result.current).toStrictEqual({
      queueColored: expect.any(Function),
      seedPending: expect.any(Function),
    });
  });

  it("places the subgroups among their siblings", () => {
    const first = group("first");
    const second = group("second");

    expect(
      queued(group("parent", { children: [first, second] })),
    ).toStrictEqual([
      { count: 2, depth: 2, group: first, index: 0, parent: undefined },
      { count: 2, depth: 2, group: second, index: 1, parent: undefined },
    ]);
  });

  it("queues none for a group without subgroups", () => {
    expect(queued(group("leaf"))).toStrictEqual([]);
  });

  it("stacks the groups so the first pops first", () => {
    const first = group("first");
    const pending = seedPending([first, group("second")]);

    expect(pending.pop()).toStrictEqual({
      count: 2,
      depth: 1,
      group: first,
      index: 0,
      parent: undefined,
    });
  });
});
