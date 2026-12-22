import { act, renderHook, waitFor } from "@testing-library/react";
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
    const { getSearch, wrapper } = await createSearchWrapper({
      layout: "skyfield",
      "skyfield.focus": "body:mars",
    });
    const { result } = renderHook(
      () => useSkyfieldPendingWrite(SETTINGS, { kind: "body", slug: "mars" }),
      { wrapper },
    );
    const position = {
      bottomAltitudeDegrees: 10,
      longitudeDegrees: 10,
      verticalFieldOfViewDegrees: 45,
    };

    expect(result.current).toStrictEqual({
      stateReference: expect.any(Object) as unknown,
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
});
