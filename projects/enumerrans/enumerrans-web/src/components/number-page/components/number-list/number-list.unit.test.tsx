import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RouterWrapper } from "../../../../../testing/router-wrapper";

import { NumberList } from "./number-list";

describe(NumberList, () => {
  it("applies its class name", () => {
    render(
      <NumberList
        className="number-list"
        values={[]}
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByTestId("number-list").className).toBe("number-list");
  });

  it("links each number", () => {
    render(<NumberList values={[2, 3]} />, { wrapper: RouterWrapper });

    expect(
      screen.getAllByTestId("number-link").map((box) => box.textContent),
    ).toStrictEqual(["2", "3"]);
  });
});
