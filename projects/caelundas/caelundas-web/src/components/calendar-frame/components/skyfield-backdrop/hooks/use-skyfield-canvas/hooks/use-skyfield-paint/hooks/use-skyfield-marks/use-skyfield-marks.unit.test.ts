import { renderHook } from "@testing-library/react";
import { useLayoutEffect } from "react";
import { describe, expect, it, vi } from "vitest";

import { installRecordingContext } from "../../../../../../../../../../../testing/browser/recording-context";

import {
  readSkyfieldIconLoads,
  readTintedIcon,
} from "./skyfield-mark.utilities";
import { useSkyfieldMarks } from "./use-skyfield-marks";

describe(useSkyfieldMarks, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldMarks());

    // The count is of every icon since the page loaded.
    expect(result.current).toStrictEqual({
      iconsLoaded: readSkyfieldIconLoads(),
    });
  });

  it("counts an icon that arrives before it has subscribed", () => {
    installRecordingContext();

    const image = document.createElement("img");

    // `new Image()` answers with what the stubbed function returns.
    /** Every new image is the one the test watches. */
    function createImage(): HTMLImageElement {
      return image;
    }

    vi.stubGlobal("Image", createImage);

    const before = readSkyfieldIconLoads();
    const { result } = renderHook(() => {
      const icons = useSkyfieldMarks();

      // As a first paint does, before any passive effect has run.
      useLayoutEffect(() => {
        readTintedIcon("early.svg", "#ffffff", 13);
        image.dispatchEvent(new Event("load"));
      }, []);

      return icons;
    });

    expect(result.current.iconsLoaded).toBe(before + 1);

    vi.unstubAllGlobals();
  });
});
