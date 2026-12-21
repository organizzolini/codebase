import { describe, expect, it } from "vitest";

import {
  TEST_MOON_DISTANCE,
  TEST_SUN_LONGITUDE,
  TEST_TRACK_SPEED,
} from "./eclipse-test.constants";
import {
  getTestContactLimit,
  getTestTotalityLimit,
  getTrackCoordinates,
  getTrackWindow,
} from "./eclipse-test.utilities";

describe("eclipse test utilities", () => {
  describe(getTestContactLimit, () => {
    it("is wider for a lunar eclipse than for a solar one", () => {
      expect(getTestContactLimit("lunar")).toBeGreaterThan(
        getTestContactLimit("solar"),
      );
    });
  });

  describe(getTestTotalityLimit, () => {
    it("is positive and narrower than the lunar contact limit", () => {
      expect(getTestTotalityLimit()).toBeGreaterThan(0);
      expect(getTestTotalityLimit()).toBeLessThan(getTestContactLimit("lunar"));
    });
  });

  describe(getTrackCoordinates, () => {
    it("targets the Sun for a solar eclipse", () => {
      const coordinates = getTrackCoordinates({
        alongTrack: 0,
        crossTrack: 0,
        kind: "solar",
      });

      expect(coordinates.longitudeMoon).toBe(TEST_SUN_LONGITUDE);
      expect(coordinates.distanceMoon).toBe(TEST_MOON_DISTANCE);
    });

    it("targets the antisolar point for a lunar eclipse", () => {
      const coordinates = getTrackCoordinates({
        alongTrack: 0,
        crossTrack: 0,
        kind: "lunar",
      });

      expect(coordinates.longitudeMoon).toBe(TEST_SUN_LONGITUDE + 180);
    });
  });

  describe(getTrackWindow, () => {
    it("steps one minute of track between the previous, current and next", () => {
      const window = getTrackWindow({
        crossTrack: 0,
        kind: "solar",
        minutes: 0,
      });

      expect(window.current.longitudeMoon).toBeCloseTo(TEST_SUN_LONGITUDE);
      expect(
        window.next.longitudeMoon - window.previous.longitudeMoon,
      ).toBeCloseTo(2 * TEST_TRACK_SPEED);
    });
  });
});
