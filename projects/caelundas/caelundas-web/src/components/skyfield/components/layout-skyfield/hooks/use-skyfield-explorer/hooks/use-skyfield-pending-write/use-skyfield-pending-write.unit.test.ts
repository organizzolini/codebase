import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createSearchWrapper } from "../../../../../../../../../testing/render-with-search";
import { DEFAULT_OPTIONS } from "../../../../../../hooks/use-skyfield/skyfield.constants";

import { useSkyfieldPendingWrite } from "./use-skyfield-pending-write";

import type { SkyfieldProjectionName } from "../../../../../../hooks/use-skyfield/skyfield.types";
import type { SkyfieldExplorerState } from "../../use-skyfield-explorer.types";

/** The hook's result, over a link naming nothing. */
async function renderPendingWrite(
  projection: SkyfieldProjectionName = "stereographic",
): Promise<ReturnType<typeof useSkyfieldPendingWrite>> {
  const { wrapper } = await createSearchWrapper({});

  return renderHook(() => useSkyfieldPendingWrite(undefined, projection), {
    wrapper,
  }).result.current;
}

describe(useSkyfieldPendingWrite, () => {
  it("returns its result", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      layout: "skyfield",
      "skyfield.focus": "body:mars",
    });
    const { result } = renderHook(
      () =>
        useSkyfieldPendingWrite(
          { kind: "body", slug: "mars" },
          "stereographic",
        ),
      { wrapper },
    );
    const position = {
      bottomAltitudeDegrees: 10,
      longitudeDegrees: 10,
      verticalFieldOfViewDegrees: 45,
    };

    expect(result.current).toStrictEqual({
      cancelPendingWrite: expect.any(Function) as unknown,
      stateReference: expect.any(Object) as unknown,
      toCameraPose: expect.any(Function) as unknown,
      writePending: expect.any(Function) as unknown,
      writeViewPosition: expect.any(Function) as unknown,
    });

    act(() => {
      result.current.writeViewPosition(position, false);
    });

    // A zoom writes its field of view alone, so the focus stays
    await waitFor(() => {
      expect(getSearch()).toStrictEqual({
        layout: "skyfield",
        "skyfield.focus": "body:mars",
        "skyfield.vFov": 45,
      });
    });

    act(() => {
      result.current.writeViewPosition(position, true);
    });

    // A pan names the view, which releases it
    await waitFor(() => {
      expect(getSearch()).toStrictEqual({
        layout: "skyfield",
        "skyfield.altBottom": 10,
        "skyfield.lon": 10,
        "skyfield.vFov": 45,
      });
    });
  });

  describe("cancelPendingWrite", () => {
    it("drops the waiting write", async () => {
      const { cancelPendingWrite } = await renderPendingWrite();

      vi.useFakeTimers();
      const write = vi.fn<() => void>();
      const state = {
        commitTimer: setTimeout(write, 100),
      } as unknown as SkyfieldExplorerState;

      cancelPendingWrite(state);
      vi.runAllTimers();
      vi.useRealTimers();

      expect(write).not.toHaveBeenCalled();
      expect(state.commitTimer).toBeUndefined();
    });
  });

  describe("toCameraPose", () => {
    it("shows the position from the camera's centre, zoomed by its view", async () => {
      const { toCameraPose } = await renderPendingWrite();

      expect(
        toCameraPose({
          bottomAltitudeDegrees: 0,
          longitudeDegrees: 10,
          verticalFieldOfViewDegrees:
            DEFAULT_OPTIONS.verticalFieldOfViewDegrees / 2,
        }),
      ).toStrictEqual({ altitudeDegrees: 45, longitudeDegrees: 10, zoom: 2 });
    });

    it("starts a cylindrical map on the equator", async () => {
      const { toCameraPose } = await renderPendingWrite("mercator");

      expect(
        toCameraPose({
          bottomAltitudeDegrees: 0,
          longitudeDegrees: 10,
          verticalFieldOfViewDegrees: 90,
        }),
      ).toStrictEqual({ altitudeDegrees: 0, longitudeDegrees: 10, zoom: 1 });
    });
  });

  describe("writeViewPosition", () => {
    it("writes the altitude a drag of a cylindrical map ended at", async () => {
      const { getSearch, wrapper } = await createSearchWrapper({});
      const { result } = renderHook(
        () => useSkyfieldPendingWrite(undefined, "equirectangular"),
        { wrapper },
      );

      act(() => {
        result.current.writeViewPosition(
          {
            bottomAltitudeDegrees: 10,
            longitudeDegrees: 10,
            verticalFieldOfViewDegrees: 45,
          },
          true,
        );
      });

      await waitFor(() => {
        expect(getSearch()).toMatchObject({ "skyfield.altBottom": 10 });
      });
    });
  });
});
