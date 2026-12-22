import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../../../../../testing/render-with-search";

import { useSkyfieldPendingWrite } from "./use-skyfield-pending-write";

const SETTINGS = {
  bottomAltitudeDegrees: 0,
  longitudeDegrees: 10,
  verticalFieldOfViewDegrees: 90,
};

describe(useSkyfieldPendingWrite, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "skyfield" });
    const { result } = renderHook(
      () => useSkyfieldPendingWrite(SETTINGS, undefined),
      { wrapper },
    );

    expect(result.current).toStrictEqual({
      stateReference: {
        current: {
          commitTimer: undefined,
          dragOrigin: null,
          focus: undefined,
          panned: false,
          pending: SETTINGS,
        },
      },
      writeViewPosition: expect.any(Function) as unknown,
    });
  });
});
