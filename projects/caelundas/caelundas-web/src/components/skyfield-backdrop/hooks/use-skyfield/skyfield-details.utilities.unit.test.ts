import { describe, expect, it, vi } from "vitest";

import {
  computeFocusTarget,
  eclipticToEquatorial,
  getSkyfieldDetails,
  publishLiveSkyfieldCamera,
  publishSkyfieldDetails,
  subscribeLiveSkyfieldCamera,
  subscribeSkyfieldDetails,
} from "./skyfield-details.utilities";

describe("skyfield-details.utilities", () => {
  it("converts ecliptic longitudes to equatorial coordinates", () => {
    const vernalEquinox = eclipticToEquatorial(0);
    const summerSolstice = eclipticToEquatorial(90);

    expect(vernalEquinox.rightAscensionHours).toBeCloseTo(0, 3);
    expect(vernalEquinox.declinationDegrees).toBeCloseTo(0, 3);
    expect(summerSolstice.rightAscensionHours).toBeCloseTo(6, 3);
    expect(summerSolstice.declinationDegrees).toBeCloseTo(23.44, 1);
  });

  it("computes camera targets that center a celestial point", () => {
    const target = computeFocusTarget(
      { declinationDegrees: 13.5, rightAscensionHours: 10 },
      50,
      120,
    );

    expect(target).toStrictEqual({
      altBottom: -31.5,
      lon: 136,
      vFov: 50,
    });
  });

  it("notifies subscribers when details or live camera poses are published", () => {
    const detailListener = vi.fn();
    const cameraListener = vi.fn();
    const unsubscribeDetails = subscribeSkyfieldDetails(detailListener);
    const unsubscribeCamera = subscribeLiveSkyfieldCamera(cameraListener);

    publishSkyfieldDetails({ bodies: [], constellations: [] });
    publishLiveSkyfieldCamera({
      altitudeDegrees: 60,
      longitudeDegrees: -74,
      zoom: 0.5,
    });

    expect(detailListener).toHaveBeenCalledTimes(1);
    expect(getSkyfieldDetails()).toStrictEqual({
      bodies: [],
      constellations: [],
    });
    expect(cameraListener).toHaveBeenCalledWith({
      altitudeDegrees: 60,
      longitudeDegrees: -74,
      zoom: 0.5,
    });

    unsubscribeDetails();
    unsubscribeCamera();
  });
});
