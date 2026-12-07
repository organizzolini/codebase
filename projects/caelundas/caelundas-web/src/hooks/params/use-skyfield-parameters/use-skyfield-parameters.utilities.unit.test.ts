import { describe, expect, it } from "vitest";

import { readSkyfieldParameters } from "./use-skyfield-parameters.utilities";

const SKY = {
  skyfield: "off",
  "skyfield.altBottom": 5,
  "skyfield.bottom": "0d1533",
  "skyfield.constellations": "zodiac,ursa_major",
  "skyfield.debug": true,
  "skyfield.ecliptic": true,
  "skyfield.eclipticColor": "ffb877",
  "skyfield.eclipticOpacity": 0.4,
  "skyfield.eclipticWidth": 1.5,
  "skyfield.lat": 51.5,
  "skyfield.lineColor": "ff8800",
  "skyfield.lineOpacity": 0.5,
  "skyfield.lineWidth": 2,
  "skyfield.lon": -0.1,
  "skyfield.maxMag": 5,
  "skyfield.opacity": 0.4,
  "skyfield.pixelsPerSecond": 20,
  "skyfield.starScale": 1.5,
  "skyfield.top": "04060f",
  "skyfield.vFov": 30,
};

describe(readSkyfieldParameters, () => {
  it("passes the sky keys through untouched, for the backdrop to read", () => {
    expect(readSkyfieldParameters({ ...SKY, layout: "month" })).toStrictEqual(
      SKY,
    );
  });

  it("reads again what it read, so a written link round trips", () => {
    const read = readSkyfieldParameters(SKY);

    expect(readSkyfieldParameters({ ...read })).toStrictEqual(read);
  });

  it("forgets a value that is no number, boolean or text, and the keys it does not know", () => {
    const read = readSkyfieldParameters({
      "skyfield.lat": { nested: true },
      "skyfield.surfaceOpacity": 0.7,
    });

    expect(read["skyfield.lat"]).toBeUndefined();
    expect(read).not.toHaveProperty("skyfield.surfaceOpacity");
  });

  it("reads the old sky keys as skyfield keys, and writes only the new", () => {
    const read = readSkyfieldParameters({
      sky: "off",
      "sky.lat": 10,
      "sky.opacity": 1,
    });

    expect(read).toMatchObject({
      skyfield: "off",
      "skyfield.lat": 10,
      "skyfield.opacity": 1,
    });
    expect(read).not.toHaveProperty("sky");
    expect(read).not.toHaveProperty("sky.lat");
  });

  it("prefers a skyfield key to the sky key it replaces", () => {
    expect(
      readSkyfieldParameters({
        "sky.lat": 10,
        "sky.lon": 20,
        "skyfield.lat": 30,
      }),
    ).toMatchObject({ "skyfield.lat": 30, "skyfield.lon": 20 });
  });
});
