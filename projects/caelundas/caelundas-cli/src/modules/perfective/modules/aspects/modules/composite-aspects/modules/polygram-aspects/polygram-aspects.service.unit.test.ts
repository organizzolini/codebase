import moment from "moment-timezone";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsModule } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";
import { ProgressiveUtilitiesService } from "../../../../../../../progressive-utilities/progressive-utilities.service";
import { AspectEventFormattingModule } from "../../../aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.module";
import { CompoundShapesModule } from "../compound-shapes/compound-shapes.module";

import { POLYGRAM_ASPECTS } from "./polygram-aspects.constants";
import { PolygramAspectsService } from "./polygram-aspects.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type { AspectBodies } from "../../../../aspects.types";
import type { Polygram } from "./polygram-aspects.types";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";

const BODIES: readonly Body[] = [
  "sun",
  "moon",
  "mars",
  "venus",
  "jupiter",
  "saturn",
];

/** A star's aspects, its points filled by `bodies` in order. */
function edgesOf(
  { shape }: Polygram,
  bodies: readonly Body[] = BODIES,
): AspectBodies[] {
  return shape.edges.flatMap(([from, to, aspect]) => {
    const first = bodies[from];
    const second = bodies[to];
    return first && second ? [{ aspect, bodies: [first, second] }] : [];
  });
}

describe(PolygramAspectsService, () => {
  let service: PolygramAspectsService;
  let logger: BuiltTestingModule<PolygramAspectsService>["logger"];

  const minute = moment.utc("2026-03-21T12:00:00.000Z");
  const testingModuleOptions = {
    imports: [
      AspectEventFormattingModule,
      CompoundShapesModule,
      EphemerisConstantsModule,
    ],
    providers: [ProgressiveUtilitiesService],
  };

  beforeAll(async () => {
    ({ instance: service, logger } = await buildTestingModule(
      PolygramAspectsService,
      testingModuleOptions,
    ));
  });

  beforeEach(() => {
    logger.warn.mockClear();
  });

  const detect = (
    currentAspectBodies: AspectBodies[],
    previousAspectBodies: AspectBodies[],
    at = minute,
  ): DetectedCalendarEvent[] =>
    service.detect({ currentAspectBodies, minute: at, previousAspectBodies });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PolygramAspectsService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(PolygramAspectsService);
  });

  it.each([
    {
      event: {
        description: "Jupiter, Mars, Moon, Sun, Venus pentagram forming",
        summary: "⭐♃♂️🌙☀️♀️ Jupiter, Mars, Moon, Sun, Venus pentagram",
        tags: [
          "Astronomy",
          "Astrology",
          "Compound Aspect",
          "Quintuple Aspect",
          "Pentagram",
          "Forming",
          "Jupiter",
          "Mars",
          "Moon",
          "Sun",
          "Venus",
        ],
      },
      index: 0,
      name: "pentagram",
    },
    {
      event: {
        description: "Jupiter, Mars, Moon, Saturn, Sun, Venus hexagram forming",
        summary:
          "🔯♃♂️🌙♄☀️♀️ Jupiter, Mars, Moon, Saturn, Sun, Venus hexagram",
        tags: [
          "Astronomy",
          "Astrology",
          "Compound Aspect",
          "Sextuple Aspect",
          "Hexagram",
          "Forming",
          "Jupiter",
          "Mars",
          "Moon",
          "Saturn",
          "Sun",
          "Venus",
        ],
      },
      index: 1,
      name: "hexagram",
    },
  ])(
    "titles a $name the same whatever order its aspects are in",
    ({ event, index }) => {
      const edges = POLYGRAM_ASPECTS.slice(index, index + 1).flatMap(
        (polygram) => edgesOf(polygram),
      );
      const reversed = edges
        .toReversed()
        .map(({ aspect, bodies: [first, second] }): AspectBodies => ({
          aspect,
          bodies: [second, first],
        }));
      const expected = [{ ...event, end: minute, start: minute }];

      expect(detect(edges, edges.slice(1))).toStrictEqual(expected);
      expect(detect(reversed, reversed.slice(1))).toStrictEqual(expected);
    },
  );

  describe.each(
    POLYGRAM_ASPECTS.map(
      (polygram) => [polygram.shape.name, polygram] as const,
    ),
  )("for a %s", (_name, polygram) => {
    const edges = edgesOf(polygram);
    const phasesOf = (events: DetectedCalendarEvent[]): string[] =>
      events.flatMap(({ tags }) =>
        tags.filter((tag) => ["Dissolving", "Forming"].includes(tag)),
      );

    it("forms or dissolves with each one of its aspects", () => {
      for (const missing of edges) {
        const others = edges.filter((edge) => edge !== missing);

        expect(phasesOf(detect(edges, others))).toStrictEqual(["Forming"]);
        expect(phasesOf(detect(others, edges))).toStrictEqual(["Dissolving"]);
      }
    });

    it("detects nothing while it holds, or while an aspect is missing", () => {
      expect(detect(edges, edges)).toStrictEqual([]);
      expect(detect(edges.slice(1), edges.slice(2))).toStrictEqual([]);
      expect(detect([], [])).toStrictEqual([]);
    });

    it("detects nothing when one of its aspects is another", () => {
      const [first, ...others] = edges;
      const wrong: AspectBodies[] = first
        ? [{ ...first, aspect: "square" }, ...others]
        : [];

      expect(detect(wrong, others)).toStrictEqual([]);
    });

    it("pairs each occurrence into its own span", () => {
      const at = (day: number): moment.Moment =>
        minute.clone().add(day, "days");
      const events = [
        ...detect(edges, [], at(0)),
        ...detect([], edges, at(1)),
        ...detect(edges, [], at(7)),
        ...detect([], edges, at(9)),
      ];

      expect(
        service
          .detectProgressive([...events, ...events])
          .map(({ description, end, start, tags }) => ({
            description,
            end: end.toISOString(),
            start: start.toISOString(),
            tags,
          })),
      ).toStrictEqual(
        [
          [0, 1],
          [7, 9],
        ].map(([from = 0, to = 0]) => ({
          description: events[0]?.description.replace(" forming", ""),
          end: at(to).toISOString(),
          start: at(from).toISOString(),
          tags: events[0]?.tags.filter((tag) => tag !== "Forming"),
        })),
      );
    });

    it("warns about a forming that never dissolves", () => {
      expect(service.detectProgressive(detect(edges, []))).toStrictEqual([]);
      expect(logger.warn).toHaveBeenCalledExactlyOnceWith(
        "🔀 Unpaired progressive events",
        undefined,
        expect.objectContaining({ unpairedBeginnings: 1 }),
      );
    });

    it("never pairs the events of different bodies", () => {
      const others = edgesOf(polygram, [
        "neptune",
        "uranus",
        "pluto",
        "mercury",
        "chiron",
        "ceres",
      ]);
      const later = minute.clone().add(1, "day");

      expect(
        service.detectProgressive([
          ...detect(edges, []),
          ...detect([], others, later),
        ]),
      ).toStrictEqual([]);
    });
  });

  it("leaves the spans of other compound aspects alone", () => {
    const boundary = (phase: string): DetectedCalendarEvent => ({
      description: `Mars, Moon, Sun grand trine ${phase.toLowerCase()}`,
      end: minute,
      start: minute,
      summary: "Mars, Moon, Sun grand trine",
      tags: ["Compound Aspect", "Triple Aspect", "Grand Trine", phase],
    });

    expect(
      service.detectProgressive([boundary("Forming"), boundary("Dissolving")]),
    ).toStrictEqual([]);
  });
});
