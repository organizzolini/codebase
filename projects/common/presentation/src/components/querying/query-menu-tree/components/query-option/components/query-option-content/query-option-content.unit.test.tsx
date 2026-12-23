import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { QueryOptionContent } from "./query-option-content";

const NODE = { label: "One", note: "First", value: "one" };

describe(QueryOptionContent, () => {
  it("draws the name, note and count under its class name", () => {
    render(
      <QueryOptionContent
        className="query-option-content"
        counts="1/2"
        labelId="name"
        node={NODE}
      />,
    );

    expect(screen.getByTestId("query-option-content").className).toBe(
      "query-option-content",
    );
    expect(screen.getByText("One").id).toBe("name");
    expect(screen.getByTestId("query-option-note").textContent).toBe("First");
    expect(screen.getByTestId("query-option-counts").textContent).toBe("1/2");
  });

  it("draws trailing text in place of the count", () => {
    render(
      <QueryOptionContent
        counts="1/2"
        labelId="name"
        node={{ ...NODE, trailing: "new" }}
      />,
    );

    expect(screen.getByTestId("query-option-trailing").textContent).toBe("new");
    expect(screen.queryByTestId("query-option-counts")).toBeNull();
  });
});
