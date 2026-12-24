import { describe, expect, it } from "vitest";

import { PIPELINE_TEST_TIMEOUT_MILLISECONDS } from "../pipeline/pipeline-window.constants";
import { runPipelineWindow } from "../pipeline/pipeline-window.functions";

import type { DetectorFamily } from "../../src/modules/perfective/perfective.types";
import type { PipelineWindow } from "../pipeline/pipeline-window.types";

const philadelphia = { latitude: 39.949_309, longitude: -75.171_69 };
const aspectsOnly = { families: new Set<DetectorFamily>(["aspects"]) };

/** Sweeps the aspects over two local days. */
const sweep = async (
  startDate: string,
  endDate: string,
): Promise<PipelineWindow> =>
  runPipelineWindow({ ...philadelphia, endDate, startDate }, aspectsOnly);

/**
 * The compound spans of one sweep that reach into both windows, by name and
 * minutes.
 */
function sharedSpans(
  sweepOf: PipelineWindow,
  [first, second]: [PipelineWindow, PipelineWindow],
): string[] {
  const firstEnd = first.input.end.clone().endOf("day").startOf("minute");
  const secondStart = second.input.start.clone().startOf("day");

  return sweepOf.progressive
    .filter(
      (event) =>
        event.tags.includes("Compound Aspect") &&
        !event.start.isAfter(firstEnd) &&
        !event.end.isBefore(secondStart),
    )
    .map(
      ({ end, start, summary }) =>
        `${start.toISOString()} ${end.toISOString()} ${summary}`,
    )
    .toSorted();
}

/**
 * A stored event is keyed by its name, start and end, so two windows that see
 * the same span must describe it the same way.
 */
describe(
  "compound spans two windows share",
  { timeout: PIPELINE_TEST_TIMEOUT_MILLISECONDS },
  () => {
    it("ends a stellium when a body joins it after the window's end", async () => {
      expect.hasAssertions();

      const windows: [PipelineWindow, PipelineWindow] = [
        await sweep("2025-07-02", "2025-07-03"),
        await sweep("2025-07-04", "2025-07-05"),
      ];
      const spans = sharedSpans(windows[0], windows);

      expect(spans).toContain(
        "2025-07-03T17:21:00.000Z 2025-07-04T10:58:00.000Z ✨🝻⚶🌚 Haumea, Lunar Apogee, Vesta stellium",
      );
      expect(sharedSpans(windows[1], windows)).toStrictEqual(spans);
    });

    it("keeps the spans that change on a window's first minute", async () => {
      expect.hasAssertions();

      const windows: [PipelineWindow, PipelineWindow] = [
        await sweep("2025-07-04", "2025-07-05"),
        await sweep("2025-07-05", "2025-07-06"),
      ];
      const spans = sharedSpans(windows[0], windows);

      // The Moon leaves Haumea at 04:00, midnight in Philadelphia.
      expect(spans).toStrictEqual(
        expect.arrayContaining([
          "2025-07-04T10:58:00.000Z 2025-07-05T04:00:00.000Z 🌟🌙🝻⚶🌚 Haumea, Lunar Apogee, Moon, Vesta stellium",
          "2025-07-05T04:00:00.000Z 2025-07-12T20:53:00.000Z ✨🝻⚶🌚 Haumea, Lunar Apogee, Vesta stellium",
        ]),
      );
      expect(sharedSpans(windows[1], windows)).toStrictEqual(spans);
    });
  },
);
