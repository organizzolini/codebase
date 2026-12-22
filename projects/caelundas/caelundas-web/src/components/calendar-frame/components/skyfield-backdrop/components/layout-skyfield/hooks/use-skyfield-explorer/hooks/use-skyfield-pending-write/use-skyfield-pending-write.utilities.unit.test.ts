import { describe, expect, it, vi } from "vitest";

import { DEFAULT_OPTIONS } from "../../../../../../hooks/use-skyfield/skyfield.constants";

import {
  cancelPendingWrite,
  toCameraPose,
} from "./use-skyfield-pending-write.utilities";

import type { SkyfieldExplorerState } from "../../use-skyfield-explorer.types";

describe("the pending write's utilities", () => {
  describe(cancelPendingWrite, () => {
    it("drops the waiting write", () => {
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

  describe(toCameraPose, () => {
    it("shows the position from the camera's centre, zoomed by its view", () => {
      expect(
        toCameraPose({
          bottomAltitudeDegrees: 0,
          longitudeDegrees: 10,
          verticalFieldOfViewDegrees:
            DEFAULT_OPTIONS.verticalFieldOfViewDegrees / 2,
        }),
      ).toStrictEqual({ altitudeDegrees: 45, longitudeDegrees: 10, zoom: 2 });
    });
  });
});
