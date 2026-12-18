import { describe, expect, it } from "vitest";

import { bodies } from "../../src/modules/ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import { PIPELINE_TEST_TIMEOUT_MILLISECONDS } from "../pipeline/pipeline-window.constants";
import { runPipelineWindow } from "../pipeline/pipeline-window.functions";

import type { DetectedCalendarEvent } from "../../src/modules/calendar-events/calendar-events.types";
import type { DetectorFamily } from "../../src/modules/perfective/perfective.types";

/**
 * Philadelphia, 8–10 October 2026, where a T-square repeats; checks shape.
 */
const octoberWindow = {
  endDate: "2026-10-10",
  latitude: 39.949_309,
  longitude: -75.171_69,
  startDate: "2026-10-08",
};

/** Only the aspect detectors: no other family's events are asserted on. */
const aspectsOnly = { families: new Set<DetectorFamily>(["aspects"]) };

const tSquareTitle = "Ceres, Lunar Apogee, Moon t-square";

/** Identifies a compound boundary by its minute, bodies, pattern, phase and focal body. */
function boundaryKey(event: DetectedCalendarEvent): string {
  return [event.start.toISOString(), ...event.tags.toSorted()].join("|");
}

/** Compound events that mark one minute rather than a span. */
function compoundBoundaries(
  events: DetectedCalendarEvent[],
): DetectedCalendarEvent[] {
  return events.filter(
    (event) =>
      event.tags.includes("Compound Aspect") && event.end.isSame(event.start),
  );
}

/** Lower-cased body names, to find a simple aspect's two bodies. */
const bodyNames = new Set(bodies.map((body) => body.toLowerCase()));

/** Lower-cased tag labels, since simple and compound events case body names differently. */
function lowerTags(event: DetectedCalendarEvent): string[] {
  return event.tags.map((tag) => tag.toLowerCase());
}

describe(
  "compound aspects over a real window",
  { timeout: PIPELINE_TEST_TIMEOUT_MILLISECONDS },
  () => {
    it("emits each compound boundary once", async () => {
      expect.hasAssertions();

      const { events } = await runPipelineWindow(octoberWindow, aspectsOnly);
      const keys = compoundBoundaries(events).map((event) =>
        boundaryKey(event),
      );

      expect(keys.length).toBeGreaterThan(0);
      expect(
        keys.filter((key, index) => keys.indexOf(key) !== index),
      ).toStrictEqual([]);
    });

    it("emits one T-square occurrence as one boundary pair and one span", async () => {
      expect.hasAssertions();

      const { events } = await runPipelineWindow(octoberWindow, aspectsOnly);
      const tSquareEvents = events.filter((event) =>
        event.description.startsWith(tSquareTitle),
      );

      expect(
        tSquareEvents.map((event) => event.tags.includes("Forming")),
      ).toStrictEqual([true, false, false]);
    });

    it("dissolves each compound on the minute one of its legs dissolves", async () => {
      expect.hasAssertions();

      const { events } = await runPipelineWindow(octoberWindow, aspectsOnly);
      const legEndings = events.filter(
        (event) =>
          event.tags.includes("Simple Aspect") &&
          event.tags.includes("Dissolving"),
      );
      const compoundEndings = compoundBoundaries(events).filter((event) =>
        event.tags.includes("Dissolving"),
      );
      const unmatched = compoundEndings.filter((compound) => {
        const compoundTags = lowerTags(compound);
        return !legEndings.some((leg) => {
          const legBodies = lowerTags(leg).filter((tag) => bodyNames.has(tag));
          return (
            leg.start.isSame(compound.start) &&
            legBodies.length === 2 &&
            legBodies.every((body) => compoundTags.includes(body))
          );
        });
      });

      expect(compoundEndings.length).toBeGreaterThan(0);
      expect(
        unmatched.map(
          (event) => `${event.start.toISOString()} ${event.description}`,
        ),
      ).toStrictEqual([]);
    });

    it("titles compound spans without a phase or a missing symbol", async () => {
      expect.hasAssertions();

      const { events } = await runPipelineWindow(octoberWindow, aspectsOnly);
      const compoundTitles = events
        .filter((event) => event.tags.includes("Compound Aspect"))
        .map((event) => ({
          isSpan: !event.end.isSame(event.start),
          summary: event.summary,
        }));

      expect(compoundTitles.some(({ isSpan }) => isSpan)).toBe(true);
      expect(
        compoundTitles.filter(
          ({ isSpan, summary }) =>
            summary.includes("undefined") ||
            (isSpan && / (?:forming|dissolving)\b/u.test(summary)),
        ),
      ).toStrictEqual([]);
    });
  },
);
