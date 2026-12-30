import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { aspectBodies } from "../../../../aspects.constants";
import { AspectsUtilitiesModule } from "../../../aspects-utilities/aspects-utilities.module";

import { StelliumService } from "./stellium.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type { AspectBodies } from "../../../../aspects.types";

/** Every two of `bodies` in conjunction. */
function conjunctionsOf(bodies: readonly Body[]): AspectBodies[] {
  return bodies.flatMap((first, index) =>
    bodies.slice(index + 1).map((second): AspectBodies => ({
      aspect: "conjunct",
      bodies: [first, second],
    })),
  );
}

describe(StelliumService, () => {
  let service: StelliumService;

  const testingModuleOptions = { imports: [AspectsUtilitiesModule] };

  const minute = moment.utc("2026-01-17T12:00:00.000Z");
  const threeBodies = conjunctionsOf(["sun", "moon", "mars"]);
  const fourBodies = conjunctionsOf(["sun", "moon", "mars", "venus"]);

  const detect = (
    currentAspectBodies: AspectBodies[],
    previousAspectBodies: AspectBodies[],
  ): DetectedCalendarEvent[] =>
    service.detect({ currentAspectBodies, minute, previousAspectBodies });

  beforeAll(async () => {
    const { instance } = await buildTestingModule(
      StelliumService,
      testingModuleOptions,
    );
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      StelliumService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(StelliumService);
  });

  it("titles and tags a stellium forming", () => {
    expect(detect(fourBodies, fourBodies.slice(0, 1))).toStrictEqual([
      {
        description: "Mars, Moon, Sun, Venus stellium forming",
        end: minute,
        start: minute,
        summary: "🌟♂️🌙☀️♀️ Mars, Moon, Sun, Venus stellium",
        tags: [
          "Astronomy",
          "Astrology",
          "Compound Aspect",
          "Stellium",
          "4 Body",
          "Forming",
          "Mars",
          "Moon",
          "Sun",
          "Venus",
        ],
      },
    ]);
  });

  it.each<{
    current: AspectBodies[];
    expected: string[];
    name: string;
    previous: AspectBodies[];
  }>([
    {
      current: threeBodies,
      expected: ["Mars, Moon, Sun stellium forming"],
      name: "the smallest stellium, three bodies, forming",
      previous: [],
    },
    {
      current: [],
      expected: ["Mars, Moon, Sun stellium dissolving"],
      name: "a stellium dissolving",
      previous: threeBodies,
    },
    {
      current: fourBodies,
      expected: [
        "Mars, Moon, Sun, Venus stellium forming",
        "Mars, Moon, Sun stellium dissolving",
      ],
      name: "a stellium growing by a body",
      previous: threeBodies,
    },
    {
      current: fourBodies,
      expected: [],
      name: "nothing while a stellium holds",
      previous: fourBodies,
    },
    {
      current: threeBodies.slice(1),
      expected: [],
      name: "nothing in fewer than three conjunctions",
      previous: [],
    },
    {
      current: [
        ...conjunctionsOf(["sun", "moon"]),
        ...conjunctionsOf(["mars", "mercury"]),
        ...conjunctionsOf(["jupiter", "venus"]),
      ],
      expected: [],
      name: "nothing in separate pairs",
      previous: [],
    },
    {
      current: threeBodies.map((edge) => ({ ...edge, aspect: "trine" })),
      expected: [],
      name: "nothing in other aspects",
      previous: [],
    },
    {
      current: fourBodies.slice(0, -1),
      expected: [
        "Mars, Moon, Sun stellium forming",
        "Moon, Sun, Venus stellium forming",
      ],
      name: "two smaller stelliums when one of four's conjunctions is missing",
      previous: [],
    },
    { current: [], expected: [], name: "nothing in no aspects", previous: [] },
  ])("detects $name", ({ current, expected, previous }) => {
    expect(
      detect(current, previous).map(({ description }) => description),
    ).toStrictEqual(expected);
  });

  it.each([
    [3, "3 Body", "✨"],
    [4, "4 Body", "🌟"],
    [5, "5 Body", "⭐"],
    [12, "12 Body", "🎆"],
    // Bigger cliques reuse the largest named stellium's symbol.
    [13, "12 Body", "🎆"],
  ])("names a stellium of %i bodies %s", (size, tag, symbol) => {
    const [stellium] = detect(conjunctionsOf(aspectBodies.slice(0, size)), []);

    expect(stellium?.tags[4]).toBe(tag);
    expect(stellium?.summary.startsWith(symbol)).toBe(true);
  });
});
