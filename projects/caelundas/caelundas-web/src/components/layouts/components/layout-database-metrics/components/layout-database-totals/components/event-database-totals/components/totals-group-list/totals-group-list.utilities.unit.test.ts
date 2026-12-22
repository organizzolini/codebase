import { describe, expect, it } from "vitest";

import { toCardState } from "./totals-group-list.utilities";

import type { MetricGroup } from "../../../../../../../../../calendar-frame/events-api.types";

function group(change: Partial<MetricGroup> = {}): MetricGroup {
  return {
    id: "a",
    isPreview: false,
    key: "a",
    label: "A",
    level: 0,
    path: null,
    rank: null,
    values: [],
    ...change,
  };
}

describe(toCardState, () => {
  it("opens a group that can open and is expanded, even before its subgroups are read", () => {
    expect(
      toCardState(group({ hasChildren: true }), new Set(["a"])),
    ).toStrictEqual({ children: [], isExpandable: true, open: true });
  });

  it("keeps a group closed until it is expanded", () => {
    expect(toCardState(group({ hasChildren: true }), new Set()).open).toBe(
      false,
    );
  });

  it("never opens a group with no subgroups, expanded or not", () => {
    expect(
      toCardState(group({ hasChildren: false }), new Set(["a"])),
    ).toStrictEqual({ children: [], isExpandable: false, open: false });
  });

  it("reads a loaded group's subgroups, and that it can open when it has none", () => {
    const child = group({ id: "a1" });
    const state = toCardState(group({ children: [child] }), new Set(["a"]));

    expect(state).toStrictEqual({
      children: [child],
      isExpandable: true,
      open: true,
    });
  });
});
