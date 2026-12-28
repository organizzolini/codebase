import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FIXTURE_ATTRIBUTES } from "../../../testing/api/numbers-api";
import { RouterWrapper } from "../../../testing/router-wrapper";

import { NumberPage } from "./number-page";

describe(NumberPage, () => {
  it("applies its class name", () => {
    render(
      <NumberPage
        attributes={FIXTURE_ATTRIBUTES.attributes}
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
        attributes={FIXTURE_ATTRIBUTES.attributes}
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
        attributes={FIXTURE_ATTRIBUTES.attributes}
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

  it("writes no note for a field that has none", () => {
    const field = FIXTURE_ATTRIBUTES.attributes.find(
      ({ valueType }) => valueType === "NUMBER",
    );
    render(
      <NumberPage
        attributes={field === undefined ? [] : [{ ...field, note: "" }]}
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

    expect(screen.getByRole("definition").textContent).toBe("—");
  });
});
