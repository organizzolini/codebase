import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FIXTURE_CATALOG } from "../../../testing/api/numbers-api";
import { RouterWrapper } from "../../../testing/router-wrapper";

import { NumberPage } from "./number-page";

describe(NumberPage, () => {
  it("applies its class name", () => {
    render(
      <NumberPage
        catalog={FIXTURE_CATALOG}
        className="number-page"
        page={{
          divisors: [1],
          fields: [],
          partners: [],
          sequences: [],
          tags: [],
          value: 1,
        }}
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByTestId("number-page").className).toBe("number-page");
  });

  it("links back to all the numbers", () => {
    render(
      <NumberPage
        catalog={FIXTURE_CATALOG}
        page={{
          divisors: [1],
          fields: [],
          partners: [],
          sequences: [],
          tags: [],
          value: 1,
        }}
      />,
      { wrapper: RouterWrapper },
    );

    expect(
      screen.getByRole("link", { name: "All numbers" }).getAttribute("href"),
    ).toContain("/?");
  });

  it("boxes its divisors and partners, leaving values plain", () => {
    render(
      <NumberPage
        catalog={FIXTURE_CATALOG}
        page={{
          divisors: [1, 2],
          fields: [{ slug: "digit-sum", value: 7 }],
          partners: [284],
          sequences: [],
          tags: [],
          value: 2,
        }}
      />,
      { wrapper: RouterWrapper },
    );

    expect(
      screen.getAllByTestId("number-link").map((box) => box.textContent),
    ).toStrictEqual(["1", "2", "284"]);
    expect(screen.getByText("7").closest("a")).toBeNull();
  });
});
