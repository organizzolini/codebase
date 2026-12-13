import { act, render, screen } from "@testing-library/react";
import { use } from "react";
import { describe, expect, it, vi } from "vitest";

import { LayoutGroupsContext } from "../../../../../hooks/layouts/use-layout-group-expansion/use-layout-group-expansion.constants";

import { LayoutGroupsProvider } from "./layout-groups-provider";

import type { LayoutGroupsValue } from "../../../../../hooks/layouts/use-layout-group-expansion/use-layout-group-expansion.types";

function renderShared(): { current: LayoutGroupsValue | undefined } {
  const shared: { current: LayoutGroupsValue | undefined } = {
    current: undefined,
  };

  function Reader(): null {
    shared.current = use(LayoutGroupsContext);

    return null;
  }

  render(
    <LayoutGroupsProvider>
      <Reader />
    </LayoutGroupsProvider>,
  );

  return shared;
}

describe(LayoutGroupsProvider, () => {
  it("applies its class name", () => {
    render(<LayoutGroupsProvider className="layout-groups-provider" />);

    expect(screen.getByTestId("layout-groups-provider").className).toBe(
      "layout-groups-provider",
    );
  });

  it("offers nothing to do until the table names its groups", () => {
    const shared = renderShared();

    expect(shared.current).toMatchObject({ provided: true });
    expect(shared.current?.canCollapse([0])).toBe(false);
    expect(shared.current?.canExpand([0])).toBe(false);
    expect(shared.current?.state.limits.size).toBe(0);
  });

  it("opens no group at first, and every group or none on request", () => {
    const shared = renderShared();

    act(() => {
      shared.current?.dispatch({
        firstPath: ["a", "a|a1"],
        groupIds: ["a", "b", "a|a1"],
        groupLevels: [0, 0, 1],
        type: "reset",
      });
    });

    expect([...(shared.current?.state.expanded ?? [])]).toStrictEqual([]);
    expect(shared.current?.canCollapse([0, 1])).toBe(false);
    expect(shared.current?.canExpand([0, 1])).toBe(true);

    act(() => {
      shared.current?.expandAll([0, 1]);
    });

    expect(shared.current?.state.expanded.size).toBe(3);
    expect(shared.current?.canCollapse([0, 1])).toBe(true);
    expect(shared.current?.canExpand([0, 1])).toBe(false);

    act(() => {
      shared.current?.collapseAll([1]);
    });

    expect(
      [...(shared.current?.state.expanded ?? [])].toSorted(),
    ).toStrictEqual(["a", "b"]);
    expect(shared.current?.canExpand([1])).toBe(true);
    expect(shared.current?.canCollapse([1])).toBe(false);

    act(() => {
      shared.current?.collapseAll([0, 1]);
    });

    expect(shared.current?.state.expanded.size).toBe(0);
    expect(shared.current?.canCollapse([0, 1])).toBe(false);
    expect(shared.current?.canExpand([0, 1])).toBe(true);
  });

  it("opens and closes one group by its id", () => {
    const shared = renderShared();

    act(() => {
      shared.current?.dispatch({
        firstPath: [],
        groupIds: ["a", "b"],
        groupLevels: [0, 0],
        type: "reset",
      });
    });
    act(() => {
      shared.current?.dispatch({ id: "a", type: "toggle" });
    });

    expect(shared.current?.state.expanded.has("a")).toBe(true);

    act(() => {
      shared.current?.dispatch({ id: "a", type: "toggle" });
    });

    expect(shared.current?.state.expanded.has("a")).toBe(false);
  });

  it("writes a user's change back, and a reset keeps the open groups in state and link alike", () => {
    const onOpenChange = vi.fn();
    const shared: { current: LayoutGroupsValue | undefined } = {
      current: undefined,
    };

    function Reader(): null {
      shared.current = use(LayoutGroupsContext);

      return null;
    }

    render(
      <LayoutGroupsProvider
        onOpenChange={onOpenChange}
        open={["a"]}
      >
        <Reader />
      </LayoutGroupsProvider>,
    );

    expect(onOpenChange).not.toHaveBeenCalled();
    expect([...(shared.current?.state.expanded ?? [])]).toStrictEqual(["a"]);

    act(() => {
      shared.current?.dispatch({ id: "b", type: "toggle" });
    });

    expect(onOpenChange).toHaveBeenLastCalledWith(["a", "b"]);

    const calls = onOpenChange.mock.calls.length;

    act(() => {
      shared.current?.dispatch({
        firstPath: [],
        groupIds: ["a", "b", "c"],
        groupLevels: [0, 0, 0],
        type: "reset",
      });
    });

    expect([...(shared.current?.state.expanded ?? [])]).toStrictEqual([
      "a",
      "b",
    ]);
    expect(onOpenChange).toHaveBeenCalledTimes(calls);
  });

  it("seeds only the open groups whose parent is open too", () => {
    const shared: { current: LayoutGroupsValue | undefined } = {
      current: undefined,
    };

    function Reader(): null {
      shared.current = use(LayoutGroupsContext);

      return null;
    }

    render(
      <LayoutGroupsProvider open={["/0:a", "/0:a/1:x", "/0:b/1:y"]}>
        <Reader />
      </LayoutGroupsProvider>,
    );

    expect([...(shared.current?.state.expanded ?? [])]).toStrictEqual([
      "/0:a",
      "/0:a/1:x",
    ]);
  });

  it("writes expand-all and collapse-all back to the link", () => {
    const onOpenChange = vi.fn();
    const shared: { current: LayoutGroupsValue | undefined } = {
      current: undefined,
    };

    function Reader(): null {
      shared.current = use(LayoutGroupsContext);

      return null;
    }

    render(
      <LayoutGroupsProvider onOpenChange={onOpenChange}>
        <Reader />
      </LayoutGroupsProvider>,
    );

    act(() => {
      shared.current?.dispatch({
        firstPath: [],
        groupIds: ["a", "b"],
        groupLevels: [0, 0],
        type: "register",
      });
    });
    act(() => {
      shared.current?.expandAll([0]);
    });

    expect(onOpenChange).toHaveBeenLastCalledWith(["a", "b"]);

    act(() => {
      shared.current?.collapseAll([0]);
    });

    expect(onOpenChange).toHaveBeenLastCalledWith([]);
  });

  it("shares how far a group's list has loaded", () => {
    const shared = renderShared();

    act(() => {
      shared.current?.dispatch({ listId: "a", shown: 100, type: "more" });
    });

    expect([...(shared.current?.state.limits ?? [])]).toStrictEqual([
      ["a", 200],
    ]);
  });
});
