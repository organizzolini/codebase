import { cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { renderCalendarRoute } from "../../../../../testing/render-route";

import { SkyfieldBackdropMount } from "./skyfield-backdrop-mount";

vi.mock(import("../../../../router"), async (importOriginal) => {
  const original = await importOriginal();

  return {
    ...original,
    getRouter: () => {
      const router = original.getRouter();

      router.update({
        ...router.options,
        InnerWrap: ({ children }) => (
          <>
            <SkyfieldBackdropMount />
            {children}
          </>
        ),
      });

      return router;
    },
  };
});

describe("skyfield backdrop load failures", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("draws nothing and reports a skyfield the API cannot draw, leaving the calendar", async () => {
    const report = vi.spyOn(console, "error").mockImplementation(() => {});

    await renderCalendarRoute("/?layout.date=2026-03-01", {
      api: { skyfieldError: "The catalog could not be read" },
    });
    await screen.findByRole("grid", { name: "March 2026" });

    await waitFor(() => {
      expect(report).toHaveBeenCalledWith(
        "The skyfield could not be loaded",
        expect.objectContaining({ message: "The catalog could not be read" }),
      );
    });

    expect(
      screen.getByTestId("skyfield-backdrop").querySelector("svg"),
    ).toBeNull();
  });
});
