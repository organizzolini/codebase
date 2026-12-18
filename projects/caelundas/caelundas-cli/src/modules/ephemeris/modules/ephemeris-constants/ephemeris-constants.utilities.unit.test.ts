import { describe, expect, it } from "vitest";

import { bodyDisplayName } from "./ephemeris-constants.utilities";

describe("ephemeris-constants.utilities", () => {
  it("names every body in start case", () => {
    expect(bodyDisplayName("north lunar node")).toBe("North Lunar Node");
    expect(bodyDisplayName("lunar apogee")).toBe("Lunar Apogee");
    expect(bodyDisplayName("moon")).toBe("Moon");
  });
});
