import { render, screen } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";

import { QueryOptionLink } from "./query-option-link";

describe(QueryOptionLink, () => {
  it("draws its content inside the element, out of the tab order", () => {
    render(
      <QueryOptionLink
        className="query-option-link"
        render={createElement("a", { className: "own", href: "/docs" })}
      >
        Content
      </QueryOptionLink>,
    );

    const link = screen.getByRole("link");

    expect(link.textContent).toBe("Content");
    expect(link.getAttribute("href")).toBe("/docs");
    expect(link.classList.contains("own")).toBe(true);
    expect(link.tabIndex).toBe(-1);
    expect(screen.getByTestId("query-option-link").className).toBe(
      "query-option-link",
    );
  });
});
