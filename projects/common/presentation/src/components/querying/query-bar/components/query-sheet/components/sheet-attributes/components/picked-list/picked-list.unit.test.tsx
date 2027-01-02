import { cleanup, render, renderHook, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../../../../attribute-menu/attribute-menu.fixtures";
import { useAttributeIndex } from "../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";

import { PickedList } from "./picked-list";

import type { QueryState } from "../../../../../../../query-link/components/query-language/query-language.types";
import type { FilterDateRange } from "../../../../../date-facet/date-facet.types";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

const rule = { operator: "IS", values: ["red"] } as const;
const QUERY: QueryState = {
  display: [],
  filtering: {
    rules: [
      { ...rule, either: "a", field: "color" },
      { ...rule, field: "status" },
      { ...rule, either: "a", field: "shape" },
    ],
  },
  layout: "table",
};

const show = (either?: string, date?: FilterDateRange): string[] => {
  render(
    <PickedList
      className="picked-list"
      date={date}
      either={either}
      index={indexAttributes(SAMPLE_ATTRIBUTES)}
      onChange={vi.fn<() => void>()}
      onOr={vi.fn<() => void>()}
      onValues={vi.fn<() => void>()}
      query={QUERY}
      strip="filter"
    />,
  );

  return screen
    .queryAllByRole("listitem")
    .map((item) =>
      [...item.querySelectorAll("[data-name]")]
        .map((name) => name.textContent)
        .join(" or "),
    );
};

describe(PickedList, () => {
  beforeEach(() => {
    cleanup();
  });

  it("applies its class name, and draws an or where its first part is", () => {
    expect(show()).toStrictEqual(["color or shape", "status"]);
    expect(screen.getByTestId("picked-list").className).toBe("picked-list");
  });

  it("lists only the or edited", () => {
    expect(show("a")).toStrictEqual(["color or shape"]);
  });

  it("parts filters by labeled lines, alike for and and or", () => {
    show();

    expect(
      screen
        .getAllByTestId("join-word")
        .map((word) => [word.textContent, word.className]),
    ).toStrictEqual([
      ["or", expect.any(String)],
      ["and", screen.getAllByTestId("join-word")[0]?.className],
    ]);
  });

  it("draws and after the days", () => {
    show(undefined, {
      navigation: {
        isToday: true,
        next: vi.fn<() => void>(),
        prev: vi.fn<() => void>(),
        title: "March 2026",
        today: vi.fn<() => void>(),
      },
    });

    expect(
      screen.getAllByTestId("join-word").map((word) => word.textContent),
    ).toStrictEqual(["and", "or", "and"]);
  });

  it("draws no and within the or edited", () => {
    show("a");

    expect(
      screen.getAllByTestId("join-word").map((word) => word.textContent),
    ).toStrictEqual(["or"]);
  });

  it("is hidden with nothing to list", () => {
    show("none");

    expect(screen.getByTestId("picked-list").className).toContain("hidden");
  });
});
