import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createSearchWrapper,
  renderWithSearch,
} from "../../../../../testing/render-with-search";

import { LayoutSkyfield } from "./layout-skyfield";

describe(LayoutSkyfield, () => {
  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "skyfield" });

    render(<LayoutSkyfield className="layout-skyfield" />, { wrapper });
    await screen.findByTestId("layout-skyfield");

    expect(screen.getByTestId("layout-skyfield").className).toBe(
      "layout-skyfield",
    );
  });

  it("renders the interactive skyfield surface", async () => {
    await renderWithSearch(<LayoutSkyfield />, {
      layout: "skyfield",
    });

    expect(screen.getByTestId("skyfield-explorer-surface")).toBeDefined();
  });
});
