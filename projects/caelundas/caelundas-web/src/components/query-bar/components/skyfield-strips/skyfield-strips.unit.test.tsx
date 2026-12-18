import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createSearchWrapper,
  renderWithSearch,
} from "../../../../../testing/render-with-search";

import { SkyfieldStrips } from "./skyfield-strips";

describe(SkyfieldStrips, () => {
  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "skyfield" });

    render(<SkyfieldStrips className="skyfield-strips" />, { wrapper });
    await screen.findByTestId("skyfield-strips");

    expect(screen.getByTestId("skyfield-strips").className).toBe(
      "skyfield-strips",
    );
  });

  it("renders Points, Lines, and camera steppers and allows zooming below 1×", async () => {
    const { getSearch } = await renderWithSearch(<SkyfieldStrips />, {
      layout: "skyfield",
    });

    for (const title of ["Points", "Lines", "Altitude", "Longitude", "Zoom"]) {
      expect(screen.getByRole("group", { name: title })).toBeDefined();
    }

    fireEvent.click(screen.getByRole("button", { name: "Zoom out" }));

    await waitFor(() => {
      expect(Number(getSearch()["skyfield.vFov"])).toBeGreaterThan(90);
    });

    fireEvent.click(screen.getByRole("button", { name: "Pan up" }));

    await waitFor(() => {
      expect(Number(getSearch()["skyfield.altBottom"])).toBeGreaterThan(0);
    });
  });
});
