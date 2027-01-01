import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HeadingLead } from "./heading-lead";

describe(HeadingLead, () => {
  it("applies its class name", () => {
    render(
      <HeadingLead
        className="heading-lead"
        columnCount={3}
        depth={0}
        layout="list"
      >
        About red
      </HeadingLead>,
    );

    expect(screen.getByTestId("heading-lead").className).toBe("heading-lead");
  });

  it("is a row as wide as the table", () => {
    render(
      <table>
        <tbody>
          <HeadingLead
            columnCount={3}
            depth={1}
            layout="table"
          >
            About red
          </HeadingLead>
        </tbody>
      </table>,
    );

    expect(
      screen.getByRole("cell", { name: "About red" }).getAttribute("colspan"),
    ).toBe("3");
  });
});
