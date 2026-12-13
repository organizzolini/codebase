import { act, renderHook, waitFor } from "@testing-library/react";
import { createElement, use } from "react";
import { describe, expect, it, vi } from "vitest";

import { serveCalendarApi } from "../../../../testing/calendar/calendar-api";
import { LayoutGroupsProvider } from "../../../components/layouts/layouts/components/layout-groups-provider/layout-groups-provider";
import { LayoutGroupsContext } from "../../layouts/use-layout-group-expansion/use-layout-group-expansion.constants";
import { useLayoutMetrics } from "../use-layout-metrics/use-layout-metrics";

import { useLayoutMetricGroups } from "./use-layout-metric-groups";

import type { UseLayoutMetricsOptions } from "../use-layout-metrics/use-layout-metrics.types";
import type { UseLayoutMetricGroupsResult } from "./use-layout-metric-groups.types";
import type { ReactNode } from "react";

type Options = UseLayoutMetricsOptions & { rootsUntilTouched?: boolean };

function createOptions(change: Partial<Options> = {}): Options {
  return {
    anchor: new Date("2026-03-01T12:00:00.000Z"),
    compare: false,
    filter: undefined,
    grouping: [{ field: "tag:body" }, { field: "tag:zodiac" }],
    metrics: ["events"],
    onNavigationChange: vi.fn<() => void>(),
    sort: undefined,
    timeZone: "America/New_York",
    ...change,
  };
}

/**
 * Opens the first path, the groups alpha and alpha's one, by their toggles.
 */
function openFirstPath(result: {
  current: { toggle: (id: string) => void };
}): void {
  act(() => {
    result.current.toggle("/0:alpha");
    result.current.toggle("/0:alpha/1:one");
  });
}

/** The groups of the metrics a layout reads, as a layout composes them. */
function useLayout(
  options: Readonly<Options>,
): UseLayoutMetricGroupsResult & { status: string } {
  const { rootsUntilTouched, ...read } = options;
  const metrics = useLayoutMetrics(read);
  const groups = useLayoutMetricGroups(metrics.data, {
    rootsUntilTouched: rootsUntilTouched ?? false,
    sort: options.sort,
  });

  return { ...groups, status: metrics.status };
}

function wrapper({ children }: { children: ReactNode }): ReactNode {
  return createElement(LayoutGroupsProvider, null, children);
}

describe(useLayoutMetricGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(
      () => useLayoutMetricGroups(undefined, { sort: undefined }),
      { wrapper },
    );

    expect(result.current).toStrictEqual({
      colorGroups: [],
      data: undefined,
      expanded: new Set<string>(),
      open: expect.any(Function) as () => void,
      rows: [],
      toggle: expect.any(Function) as () => void,
    });
  });

  it("shows only the top-level groups until a group is toggled, when asked", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions({ rootsUntilTouched: true });
    const { result } = renderHook(() => useLayout(options), { wrapper });

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    expect(result.current.expanded.size).toBe(0);
    expect(result.current.rows.map((row) => row.group.id)).toStrictEqual([
      "/0:alpha",
      "/0:beta",
    ]);

    act(() => {
      result.current.toggle("/0:beta");
    });

    // The first toggle opens that group alone, not the lazy first path.
    expect([...result.current.expanded]).toStrictEqual(["/0:beta"]);
    expect(result.current.rows.map((row) => row.group.id)).toStrictEqual([
      "/0:alpha",
      "/0:beta/1:one",
      "/0:beta/1:two",
    ]);

    act(() => {
      result.current.toggle("/0:beta");
    });

    expect(result.current.rows.map((row) => row.group.id)).toStrictEqual([
      "/0:alpha",
      "/0:beta",
    ]);
  });

  it("shows no group open at first, and the first path once it is opened", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const { result } = renderHook(() => useLayout(options), { wrapper });

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    expect([...result.current.expanded]).toStrictEqual([]);
    expect(result.current.rows.map((row) => row.group.id)).toStrictEqual([
      "/0:alpha",
      "/0:beta",
    ]);

    openFirstPath(result);

    expect([...result.current.expanded]).toStrictEqual([
      "/0:alpha",
      "/0:alpha/1:one",
    ]);
    // The first path is open, so its subgroups stand in its place, the last group's previews too.
    expect(result.current.rows.map((row) => row.group.id)).toStrictEqual([
      "/0:alpha/1:one/2:deep",
      "/0:alpha/1:one/2:more",
      "/0:alpha/1:two",
      "/0:beta",
    ]);
  });

  it("opens and closes a group by its id", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const { result } = renderHook(() => useLayout(options), { wrapper });

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    openFirstPath(result);

    await waitFor(() => {
      expect(result.current.rows).toHaveLength(4);
    });

    act(() => {
      result.current.toggle("/0:beta");
    });

    expect(result.current.rows.map((row) => row.group.id)).toStrictEqual([
      "/0:alpha/1:one/2:deep",
      "/0:alpha/1:one/2:more",
      "/0:alpha/1:two",
      "/0:beta/1:one",
      "/0:beta/1:two",
    ]);

    act(() => {
      result.current.toggle("/0:alpha");
    });

    expect(result.current.rows.map((row) => row.group.id)).toStrictEqual([
      "/0:alpha",
      "/0:beta/1:one",
      "/0:beta/1:two",
    ]);
  });

  it("names the group a toggle opens for the Group strip, and forgets it once closed", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions({ rootsUntilTouched: true });
    const { result } = renderHook(
      () => ({
        groups: use(LayoutGroupsContext),
        layout: useLayout(options),
      }),
      { wrapper },
    );

    await waitFor(() => {
      expect(result.current.layout.status).toBe("ready");
    });

    act(() => {
      result.current.layout.toggle("/0:beta", "blue");
    });

    expect(result.current.groups.state.picked).toStrictEqual([
      { color: "blue", id: "/0:beta", label: "Beta" },
    ]);

    act(() => {
      result.current.layout.toggle("/0:beta");
    });

    expect(result.current.groups.state.picked).toStrictEqual([]);
  });

  it("opens the groups named over the top-level ones, naming the last", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions({ rootsUntilTouched: true });
    const { result } = renderHook(
      () => ({
        groups: use(LayoutGroupsContext),
        layout: useLayout(options),
      }),
      { wrapper },
    );

    await waitFor(() => {
      expect(result.current.layout.status).toBe("ready");
    });

    act(() => {
      result.current.layout.open("/0:alpha", "/0:alpha/1:one");
    });

    expect([...result.current.layout.expanded]).toStrictEqual([
      "/0:alpha",
      "/0:alpha/1:one",
    ]);
    expect(result.current.groups.state.picked).toStrictEqual([
      { color: undefined, id: "/0:alpha/1:one", label: "One" },
    ]);
  });

  it("names nothing for a group the tree does not hold", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions({ rootsUntilTouched: true });
    const { result } = renderHook(
      () => ({
        groups: use(LayoutGroupsContext),
        layout: useLayout(options),
      }),
      { wrapper },
    );

    await waitFor(() => {
      expect(result.current.layout.status).toBe("ready");
    });

    act(() => {
      result.current.layout.toggle("/0:gone");
      result.current.layout.open("/0:alpha", "/0:gone");
    });

    expect(result.current.groups.state.picked).toStrictEqual([]);
  });

  it("keeps the groups open through a change of the metrics", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const { rerender, result } = renderHook(
      (options: Options) => useLayout(options),
      { initialProps: createOptions(), wrapper },
    );

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    openFirstPath(result);
    act(() => {
      result.current.toggle("/0:beta");
    });
    rerender(createOptions({ compare: true }));

    await waitFor(() => {
      expect(result.current.data?.total[0]?.previous).toBe(9);
    });

    expect([...result.current.expanded].toSorted()).toStrictEqual([
      "/0:alpha",
      "/0:alpha/1:one",
      "/0:beta",
    ]);
  });

  it("sorts the groups at every level before it shows them", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions({
      sort: [{ sortDirection: "DESC", sortKey: "NAME" }],
    });
    const { result } = renderHook(() => useLayout(options), { wrapper });

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    expect(result.current.data?.groups.map((group) => group.id)).toStrictEqual([
      "/0:beta",
      "/0:alpha",
    ]);

    act(() => {
      result.current.toggle("/0:beta");
    });

    expect(result.current.rows.map((row) => row.group.id)).toStrictEqual([
      "/0:beta/1:two",
      "/0:beta/1:one",
      "/0:alpha",
    ]);
  });

  it("keeps its groups' identity across a rerender with the same inputs, sorted", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions({
      sort: [{ sortDirection: "DESC", sortKey: "NAME" }],
    });
    const { rerender, result } = renderHook(() => useLayout(options), {
      wrapper,
    });

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    const { colorGroups, data } = result.current;

    rerender();

    expect(result.current.data).toBe(data);
    expect(result.current.colorGroups).toBe(colorGroups);
  });

  it("keeps its own open groups without a provider", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    const options = createOptions();
    const { result } = renderHook(() => useLayout(options));

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    openFirstPath(result);

    expect(result.current.rows.map((row) => row.group.id)).toStrictEqual([
      "/0:alpha/1:one/2:deep",
      "/0:alpha/1:one/2:more",
      "/0:alpha/1:two",
      "/0:beta",
    ]);

    act(() => {
      result.current.toggle("/0:beta");
    });

    expect(result.current.rows).toHaveLength(5);
  });

  it("orders the groups by a metric that is not shown, reading it without totalling it", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi();
    const options = createOptions({
      metrics: ["unique-names"],
      rootsUntilTouched: true,
      sort: [{ sortDirection: "ASC", sortKey: "COUNT" }],
    });
    const { result } = renderHook(() => useLayout(options), { wrapper });

    await waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    expect(api.requests.metrics.at(-1)?.metrics).toStrictEqual([
      "unique-names",
      "events",
    ]);
    expect(
      result.current.data?.total.map((value) => value.metric),
    ).toStrictEqual(["unique-names"]);
    expect(result.current.rows.map((row) => row.group.id)).toStrictEqual([
      "/0:beta",
      "/0:alpha",
    ]);
  });

  describe("empty groups", () => {
    it("shows every group, empty ones too, always", async () => {
      expect.hasAssertions();

      serveCalendarApi({ emptyGroups: true });

      const options = createOptions({ rootsUntilTouched: true });
      const { result } = renderHook(() => useLayout(options), {
        wrapper,
      });

      await waitFor(() => {
        expect(result.current.status).toBe("ready");
      });

      expect(result.current.rows.map((row) => row.group.id)).toStrictEqual([
        "/0:alpha",
        "/0:beta",
        "/0:zero",
        "/0:hollow",
      ]);
    });
  });
});
