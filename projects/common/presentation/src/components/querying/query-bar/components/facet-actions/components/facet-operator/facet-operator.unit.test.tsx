import {
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../../attribute-menu/attribute-menu.fixtures";
import { useAttributeIndex } from "../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";

import { FacetOperator } from "./facet-operator";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { ReactNode } from "react";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

const emitted: QueryState[] = [];
const INITIAL: QueryState = {
  display: [],
  filtering: {
    rules: [{ field: "color", operator: "IS", values: ["red"] }],
  },
  grouping: { facets: ["weight-by-ten"] },
  layout: "table",
};

function Harness(
  properties: Readonly<{
    at?: number;
    initial?: QueryState;
    maximum?: number;
    strip: "filter" | "group";
  }>,
): ReactNode {
  const { maximum } = properties;
  const [query, setQuery] = useState(properties.initial ?? INITIAL);

  return (
    <FacetOperator
      at={properties.at ?? 0}
      className="facet-operator"
      index={indexAttributes(SAMPLE_ATTRIBUTES)}
      limits={maximum === undefined ? undefined : { filterNodes: maximum }}
      onChange={(next) => {
        emitted.push(next);
        setQuery(next);
      }}
      query={query}
      strip={properties.strip}
      trigger={<button type="button">operator</button>}
    />
  );
}

async function open(): Promise<HTMLElement> {
  fireEvent.click(screen.getByRole("button", { name: "operator" }));

  return screen.findByRole("menu");
}

describe(FacetOperator, () => {
  beforeEach(() => {
    cleanup();
    emitted.length = 0;
  });

  it("applies its class name", async () => {
    render(<Harness strip="filter" />);

    const menu = await open();

    expect(menu.className).toContain("facet-operator");
  });

  it("checks the held comparison, chooses another and returns the focus", async () => {
    render(<Harness strip="filter" />);
    await open();
    const held = screen.getByRole("menuitemradio", { name: "is any of" });

    expect(held.getAttribute("aria-checked")).toBe("true");

    fireEvent.click(screen.getByRole("menuitemradio", { name: "is none of" }));

    expect(emitted.at(-1)?.filtering?.rules[0]?.negated).toBe(true);
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
      expect(document.activeElement?.textContent).toBe("operator");
    });
  });

  it("disables a comparison that would pass the filter's limit", async () => {
    // "is any of" one value is two parts, so negating it is a third.
    render(
      <Harness
        maximum={2}
        strip="filter"
      />,
    );
    await open();
    const negated = screen.getByRole("menuitemradio", { name: "is none of" });

    expect(negated.getAttribute("aria-disabled")).toBe("true");

    fireEvent.click(negated);

    expect(emitted).toStrictEqual([]);
  });

  it("offers a group's steps", async () => {
    render(<Harness strip="group" />);
    await open();
    fireEvent.click(screen.getByRole("menuitemradio", { name: "By hundred" }));

    expect(emitted.at(-1)?.grouping?.facets).toStrictEqual([
      "weight-by-hundred",
    ]);
  });

  it("opens nothing with nothing to choose", () => {
    render(
      <Harness
        at={5}
        strip="group"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "operator" }));

    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("writes nothing for the step already held", async () => {
    render(
      <Harness
        initial={{
          display: [],
          grouping: { facets: ["weight-by-ten"] },
          layout: "table",
        }}
        strip="group"
      />,
    );
    await open();
    fireEvent.click(screen.getByRole("menuitemradio", { name: "By ten" }));

    expect(emitted).toStrictEqual([]);
  });
});
