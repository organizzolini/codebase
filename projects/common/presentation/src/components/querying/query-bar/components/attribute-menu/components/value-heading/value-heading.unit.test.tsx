import { cleanup, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { BARE_ATTRIBUTE } from "../../../../query-bar.constants";

import { ValueHeading } from "./value-heading";

import type { AttributeRowModel } from "../../attribute-menu.types";

const ROW: AttributeRowModel = {
  attribute: { ...BARE_ATTRIBUTE, name: "Rose", slug: "rose" },
  beneath: undefined,
  blocked: undefined,
  box: "off",
  isDisabled: false,
  isExpanded: undefined,
  path: ["look", "color", "rose"],
  place: undefined,
  trail: undefined,
};

describe(ValueHeading, () => {
  beforeEach(() => {
    cleanup();
  });

  it("draws the heading a value starts, with its class name", () => {
    render(
      <ValueHeading
        className="w-full"
        row={{ ...ROW, heading: "Warm" }}
      />,
    );

    const heading = screen.getByTestId("value-heading");

    expect(heading.textContent).toBe("Warm");
    expect(heading.className).toContain("w-full");
  });

  it("draws nothing for a value that starts none", () => {
    render(<ValueHeading row={ROW} />);

    expect(screen.queryByTestId("value-heading")).toBeNull();
  });
});
