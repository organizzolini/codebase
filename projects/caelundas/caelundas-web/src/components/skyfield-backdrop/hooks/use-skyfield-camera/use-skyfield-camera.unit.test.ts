import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useSkyfieldCamera } from "./use-skyfield-camera";

const router = vi.hoisted(() => ({ search: {} }));

vi.mock(import("@tanstack/react-router"), () => ({
  useRouterState: ((options: {
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }) => unknown;
  }) => options.select({ location: { search: router.search } })) as never,
}));

describe(useSkyfieldCamera, () => {
  it("returns its result", () => {
    router.search = { layout: "skyfield" };

    const { result } = renderHook(() => useSkyfieldCamera({ sky: undefined }));

    expect(result.current).toStrictEqual({
      contentRef: { current: null },
    });
  });

  it("applies the full-dome camera transform directly to the SVG groups", () => {
    router.search = {
      layout: "skyfield",
      "skyfield.altBottom": 45,
      "skyfield.lon": -74,
      "skyfield.vFov": 225,
    };

    const container = document.createElement("div");

    container.innerHTML =
      '<svg viewBox="0 0 1000 800"><g data-skyfield-camera="" data-skyfield-scale="800"><g data-skyfield-spin="" data-skyfield-lst="120"></g></g></svg>';

    const { rerender, result } = renderHook(
      ({ sky }: { sky: string | undefined }) => useSkyfieldCamera({ sky }),
      { initialProps: { sky: undefined as string | undefined } },
    );

    result.current.contentRef.current = container;
    rerender({ sky: container.innerHTML });

    const camera = container.querySelector("[data-skyfield-camera]");
    const spin = container.querySelector("[data-skyfield-spin]");

    expect(camera?.getAttribute("transform")).toBe(
      "translate(500.00 400.00) scale(0.4000)",
    );
    expect(spin?.getAttribute("transform")).toBe("rotate(-120.000)");
  });
});
