import { cleanup, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { BARE_ATTRIBUTE } from "../../../../../../query-bar.constants";

import { RowFacts } from "./row-facts";

import type { AttributeRowModel } from "../../../../attribute-menu.types";

const ROW: AttributeRowModel = {
  attribute: {
    ...BARE_ATTRIBUTE,
    count: 7,
    name: "Color",
    slug: "color",
  },
  beneath: undefined,
  blocked: undefined,
  box: undefined,
  isDisabled: false,
  isExpanded: undefined,
  path: ["color"],
  place: 2,
  trail: undefined,
};

describe(RowFacts, () => {
  beforeEach(() => {
    cleanup();
  });

  it("applies its class name and id", () => {
    render(
      <RowFacts
        className="row-facts"
        id="facts"
        row={ROW}
      />,
    );

    const facts = screen.getByTestId("row-facts");

    expect(facts.className).toContain("row-facts");
    expect(facts.id).toBe("facts");
    expect(facts.textContent).toBe("7Place 2");
  });

  it("writes a count in groups of thousands", () => {
    render(
      <RowFacts
        row={{ ...ROW, attribute: { ...ROW.attribute, count: 1743 } }}
      />,
    );

    expect(screen.getByTestId("row-facts").textContent).toContain("1,743");
  });
});
