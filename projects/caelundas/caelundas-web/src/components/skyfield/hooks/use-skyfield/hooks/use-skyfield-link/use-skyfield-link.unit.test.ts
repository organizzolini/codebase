import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { useSkyfieldLink } from "./use-skyfield-link";

vi.hoisted(() => {
  vi.resetModules();
});

const chosen = vi.hoisted(() => ({ overrides: {} }));

// The link has no key for either yet, so the reader is given them.
vi.mock(
  import("../../../use-skyfield-overrides/use-skyfield-overrides"),
  async (importOriginal) => {
    const { useSkyfieldOverrides } = await importOriginal();

    return {
      useSkyfieldOverrides: () => {
        const { readSkyfieldOverrides } = useSkyfieldOverrides();

        return {
          readSkyfieldOverrides: (search) => ({
            ...readSkyfieldOverrides(search),
            ...chosen.overrides,
          }),
        };
      },
    };
  },
);

describe(useSkyfieldLink, () => {
  afterEach(() => {
    chosen.overrides = {};
    vi.restoreAllMocks();
  });

  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({});
    const { result } = renderHook(() => useSkyfieldLink(), { wrapper });

    expect(result.current).toStrictEqual({
      options: expect.any(Object) as unknown,
    });
  });

  it.each([{}, { layout: "skyfield" }])(
    "keeps the chosen pole and projection for %o",
    async (search) => {
      chosen.overrides = { pole: "south", projection: "gnomonic" };

      const { wrapper } = await createSearchWrapper(search);
      const { result } = renderHook(() => useSkyfieldLink(), { wrapper });

      expect(result.current.options).toMatchObject(chosen.overrides);
    },
  );

  it.each([
    ["gnomonic", 90, "84.0"],
    ["gnomonic", 40, "39.0"],
    ["stereographic", 40, "39.0"],
  ] as const)(
    "names the field of view the %s map really has from latitude %d",
    async (projection, latitudeDegrees, limit) => {
      const warn = vi.spyOn(console, "warn").mockReturnValue();

      chosen.overrides = {
        latitudeDegrees,
        projection,
        verticalFieldOfViewDegrees: 90,
      };

      const { wrapper } = await createSearchWrapper({});

      renderHook(() => useSkyfieldLink(), { wrapper });

      expect(warn).toHaveBeenCalledExactlyOnceWith(
        `The skyfield's field of view was reduced to ${limit} degrees to keep the pole off screen`,
      );
    },
  );

  it.each(["equirectangular", "mercator"])(
    "warns of no pole on a %s map",
    async (projection) => {
      const warn = vi.spyOn(console, "warn").mockReturnValue();

      chosen.overrides = {
        latitudeDegrees: 40,
        projection,
        verticalFieldOfViewDegrees: 90,
      };

      const { wrapper } = await createSearchWrapper({});

      renderHook(() => useSkyfieldLink(), { wrapper });

      expect(warn).not.toHaveBeenCalled();
    },
  );
});
