import {
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../../../../attribute-menu/attribute-menu.fixtures";
import { useAttributeIndex } from "../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";

import { ScopeNotice } from "./scope-notice";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

describe(ScopeNotice, () => {
  beforeEach(() => {
    cleanup();
  });

  it("names the parts of its or, applies its class name and ends it", () => {
    const onEnd = vi.fn<() => void>();
    const rule = { either: "a", operator: "IS", values: ["red"] } as const;
    render(
      <ScopeNotice
        className="scope-notice"
        either="a"
        index={indexAttributes(SAMPLE_ATTRIBUTES)}
        onEnd={onEnd}
        query={{
          display: [],
          filtering: {
            rules: [
              { ...rule, field: "color" },
              { ...rule, either: "b", field: "place" },
              { ...rule, field: "shape" },
            ],
          },
          layout: "table",
        }}
      />,
    );

    expect(screen.getByTestId("scope-notice").className).toBe("scope-notice");
    expect(screen.getByText("color or shape")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "All filters" }));

    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it("names nothing once the query has no filters", () => {
    render(
      <ScopeNotice
        either="a"
        index={indexAttributes(SAMPLE_ATTRIBUTES)}
        onEnd={vi.fn<() => void>()}
        query={{ display: [], layout: "table" }}
      />,
    );

    expect(screen.getByTestId("scope-notice").textContent).toBe(
      "Matches any of theseAll filters",
    );
  });
});
