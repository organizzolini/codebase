import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useOrderEventGroups } from "./use-order-event-groups";

import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";

const { orderEventGroups } = renderHook(() => useOrderEventGroups()).result
  .current;

describe(useOrderEventGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useOrderEventGroups());

    expect(result.current).toStrictEqual({
      orderEventGroups: expect.any(Function),
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => useOrderEventGroups());
    const first = result.current;

    rerender();

    expect(result.current.orderEventGroups).toBe(first.orderEventGroups);
  });

  function node(id: string, children: EventGroupNode[] = []): EventGroupNode {
    return {
      children,
      count: 1,
      events: [],
      id,
      key: id,
      label: id,
      level: 0,
      path: [id],
    };
  }

  const ids = (nodes: readonly EventGroupNode[]): string[] =>
    nodes.map((current) => current.id);
  const nodes = (): EventGroupNode[] => [
    node("/0:mars", [node("/0:mars/1:b"), node("/0:mars/1:a")]),
    node("/0:venus"),
    node("/0:moon"),
  ];

  it("leaves the groups as built when the API gave no order", () => {
    expect(ids(orderEventGroups(nodes(), undefined))).toStrictEqual([
      "/0:mars",
      "/0:venus",
      "/0:moon",
    ]);
    expect(ids(orderEventGroups(nodes(), null))).toStrictEqual([
      "/0:mars",
      "/0:venus",
      "/0:moon",
    ]);
  });

  it("orders every level as the API listed its groups", () => {
    const [mars, ...rest] = orderEventGroups(nodes(), [
      { id: "/0:venus" },
      {
        children: [{ id: "/0:mars/1:a" }, { id: "/0:mars/1:b" }],
        id: "/0:mars",
      },
      { id: "/0:moon" },
    ]).toReversed();

    expect(ids(rest.toReversed())).toStrictEqual(["/0:venus", "/0:mars"]);
    expect(mars?.id).toBe("/0:moon");
    expect(
      ids(
        orderEventGroups(nodes(), [
          { id: "/0:venus" },
          {
            children: [{ id: "/0:mars/1:a" }, { id: "/0:mars/1:b" }],
            id: "/0:mars",
          },
        ])[1]?.children ?? [],
      ),
    ).toStrictEqual(["/0:mars/1:a", "/0:mars/1:b"]);
  });

  it("puts a group the API did not list last, keeping built order among those", () => {
    expect(ids(orderEventGroups(nodes(), [{ id: "/0:moon" }]))).toStrictEqual([
      "/0:moon",
      "/0:mars",
      "/0:venus",
    ]);
  });
});
