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
});
