import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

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
});
