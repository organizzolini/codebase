import {
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useQueryCatalog } from "../../../../../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { BARE_ATTRIBUTE } from "../../../../../../query-bar.constants";
import { useAttributeIndex } from "../../../attribute-index/hooks/use-attribute-index/use-attribute-index";

import { OptionGroups } from "./option-groups";

import type { QueryState } from "../../../../../../../query-link/components/query-language/query-language.types";

const { countFilterNodes } = renderHook(() => useQueryCatalog()).result.current;
const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

describe(OptionGroups, () => {
  it("lists a group's options and writes a tick", () => {
    const onChange = vi.fn<(query: QueryState) => void>();
    render(
      <OptionGroups
        attribute={{
          groupingSteps: [
            {
              buckets: [{ name: "Dark", slug: "dark" }],
              name: "Shade",
              slug: "shade",
            },
          ],
          ...BARE_ATTRIBUTE,
          name: "Color",
          slug: "color",
        }}
        className="option-groups"
        index={indexAttributes([])}
        onChange={onChange}
        query={{ display: [], layout: "table" }}
      />,
    );

    fireEvent.keyDown(screen.getByRole("treeitem", { name: "Dark" }), {
      key: " ",
    });

    expect(screen.getByTestId("option-groups").className).toBe("option-groups");
    expect(onChange.mock.lastCall?.[0].filtering?.rules).toStrictEqual([
      { field: "shade", operator: "IS", values: ["dark"] },
    ]);
  });

  it("counts every range ticked against the most a filter holds", () => {
    const query: QueryState = {
      display: [],
      filtering: {
        rules: [{ field: "shade", operator: "IS", values: ["dark"] }],
      },
      layout: "table",
    };
    const held = countFilterNodes(query.filtering?.rules ?? []);
    const draw = (filterNodes: number): (null | string)[] => {
      render(
        <OptionGroups
          attribute={{
            groupingSteps: [
              {
                buckets: [
                  { name: "Dark", slug: "dark" },
                  { name: "Light", slug: "light" },
                ],
                name: "Shade",
                slug: "shade",
              },
            ],
            ...BARE_ATTRIBUTE,
            name: "Color",
            slug: "color",
          }}
          index={indexAttributes([])}
          limits={{ filterNodes }}
          onChange={vi.fn<(query: QueryState) => void>()}
          query={query}
        />,
      );

      const rows = screen
        .getAllByRole("treeitem")
        .map((row) => row.getAttribute("aria-disabled"));

      cleanup();

      return rows;
    };

    // One ticked can always be cleared; one more takes a node.
    expect(draw(held)).toStrictEqual([null, "true"]);
    expect(draw(held + 1)).toStrictEqual([null, null]);
  });
});
