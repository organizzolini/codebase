import { cleanup, render, renderHook, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../../../../attribute-menu/attribute-menu.fixtures";
import { useAttributeIndex } from "../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";

import { PickedList } from "./picked-list";

import type { QueryState } from "../../../../../../query-bar.types";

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

const show = (either?: string): string[] => {
  render(
    <PickedList
      className="picked-list"
      either={either}
      index={indexAttributes(SAMPLE_ATTRIBUTES)}
      onChange={vi.fn<() => void>()}
      onOr={vi.fn<() => void>()}
      onPicking={vi.fn<() => void>()}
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

  it("is hidden with nothing to list", () => {
    show("none");

    expect(screen.getByTestId("picked-list").className).toContain("hidden");
  });
});
