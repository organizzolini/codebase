import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BARE_ATTRIBUTE } from "../../../../../../../../query-bar.constants";

import { useOptionGroups } from "./use-option-groups";

import type { QueryState } from "../../../../../../../../query-bar.types";
import type { Attribute } from "../../../../../../attribute-menu.types";

// 🔐 Private Constants

const SIZE: Attribute = {
  groupingSteps: [
    {
      buckets: [
        { name: "0–9", slug: "0" },
        { name: "10–19", slug: "10" },
      ],
      name: "By ten",
      slug: "by-ten",
    },
    { buckets: [], name: "None", slug: "none" },
    {
      buckets: [{ name: "0–99", slug: "0" }],
      name: "By hundred",
      slug: "by-hundred",
    },
  ],
  ...BARE_ATTRIBUTE,
  name: "Size",
  slug: "size",
};
const EMPTY: QueryState = { display: [], layout: "table" };

describe(useOptionGroups, () => {
  it("writes one filter in the ranges' order, and leaves an equal one of another or alone", () => {
    const onChange = vi.fn<(query: QueryState) => void>();
    const query: QueryState = {
      ...EMPTY,
      filtering: {
        rules: [
          { field: "by-ten", operator: "IS", values: ["10"] },
          { either: "a", field: "by-ten", operator: "IS", values: ["10"] },
        ],
      },
    };
    const { result } = renderHook(() =>
      useOptionGroups({
        attribute: SIZE,
        either: "a",
        onChange,
        query,
      }),
    );

    result.current.groups[0]?.onTick("0");

    expect(onChange.mock.lastCall?.[0].filtering?.rules).toStrictEqual([
      { field: "by-ten", operator: "IS", values: ["10"] },
      { either: "a", field: "by-ten", operator: "IS", values: ["0", "10"] },
    ]);

    result.current.groups[0]?.onTick("10");

    expect(onChange.mock.lastCall?.[0].filtering?.rules).toStrictEqual([
      { field: "by-ten", operator: "IS", values: ["10"] },
    ]);
  });

  it("leaves out a step with no ranges, and opens the first, then others when asked", () => {
    const { result } = renderHook(() =>
      useOptionGroups({
        attribute: SIZE,
        either: undefined,
        onChange: vi.fn<(query: QueryState) => void>(),
        query: EMPTY,
      }),
    );
    const listOpen = (): (boolean | string)[][] =>
      result.current.groups.map(({ field, isOpen }) => [field, isOpen]);

    expect(listOpen()).toStrictEqual([
      ["by-ten", true],
      ["by-hundred", false],
    ]);
    act(() => {
      result.current.groups[1]?.onToggle?.();
    });

    expect(listOpen()).toStrictEqual([
      ["by-ten", true],
      ["by-hundred", true],
    ]);
  });
});
