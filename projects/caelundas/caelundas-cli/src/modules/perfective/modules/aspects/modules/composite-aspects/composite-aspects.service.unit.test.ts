import moment from "moment-timezone";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ProgressiveUtilitiesService } from "../../../../../progressive-utilities/progressive-utilities.service";
import { COMPOSITE_ASPECT_DETECTORS_TOKEN } from "../../aspects.constants";
import { AspectEventFormattingModule } from "../aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.module";

import { CompositeAspectsService } from "./composite-aspects.service";

import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";
import type {
  AspectBodies,
  CompositeAspectDetector,
} from "../../aspects.types";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { ModuleMetadata } from "@nestjs/common";

describe(CompositeAspectsService, () => {
  const testingModuleOptions = (
    detectors: CompositeAspectDetector[] = [],
  ): ModuleMetadata => ({
    imports: [AspectEventFormattingModule],
    providers: [
      ProgressiveUtilitiesService,
      { provide: COMPOSITE_ASPECT_DETECTORS_TOKEN, useValue: detectors },
    ],
  });

  /** The service over `detectors`, with the logger its pairing warns through. */
  const build = async (
    detectors?: CompositeAspectDetector[],
  ): Promise<BuiltTestingModule<CompositeAspectsService>> =>
    buildTestingModule(
      CompositeAspectsService,
      testingModuleOptions(detectors),
    );

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      CompositeAspectsService,
      testingModuleOptions(),
    );

    expect(instance).toBeInstanceOf(CompositeAspectsService);
  });

  it("runs no detector while the compound aspects stand unchanged", async () => {
    const detect = vi
      .fn<CompositeAspectDetector["detect"]>()
      .mockReturnValue([]);
    const { instance: service } = await build([{ detect }]);
    const trine: AspectBodies = { aspect: "trine", bodies: ["moon", "sun"] };
    const apsis: AspectBodies = {
      aspect: "trine",
      bodies: ["moon", "earth aphelion"],
    };

    service.detect({
      currentAspectBodies: [trine],
      minute: moment.utc("2026-10-20T12:00:00Z"),
      previousAspectBodies: [trine, apsis],
    });

    expect(detect).not.toHaveBeenCalled();
  });

  it("deduplicates compound events emitted under different body orderings", async () => {
    const minute = moment.utc("2026-10-20T12:00:00Z");
    const kite = (order: string[]): DetectedCalendarEvent => ({
      description: "Jupiter, Mars, Moon, Venus kite forming (Venus focal)",
      end: minute,
      start: minute,
      summary: ` 🪁 ${order.join("-")} kite forming`,
      tags: [
        "Astronomy",
        "Astrology",
        "Compound Aspect",
        "Quadruple Aspect",
        "Kite",
        "Forming",
        ...order,
        "Venus Focal",
      ],
    });
    const detector: CompositeAspectDetector = {
      detect: vi
        .fn<CompositeAspectDetector["detect"]>()
        .mockReturnValue([
          kite(["Moon", "Mars", "Jupiter", "Venus"]),
          kite(["Moon", "Jupiter", "Mars", "Venus"]),
        ]),
    };
    const { instance: service } = await build([detector, detector]);

    expect(
      service.detect({
        currentAspectBodies: [{ aspect: "trine", bodies: ["moon", "sun"] }],
        minute,
        previousAspectBodies: [],
      }),
    ).toStrictEqual([kite(["Moon", "Mars", "Jupiter", "Venus"])]);
  });

  it("hands the detectors only the compound bodies' aspects", async () => {
    const minute = moment.utc("2026-10-20T12:00:00Z");
    const detect = vi
      .fn<CompositeAspectDetector["detect"]>()
      .mockReturnValue([]);
    const { instance: service } = await build([{ detect }]);
    const kept: AspectBodies = { aspect: "conjunct", bodies: ["sun", "moon"] };
    const kept2: AspectBodies = {
      aspect: "trine",
      bodies: ["ceres", "lilith"],
    };
    const point: AspectBodies = {
      aspect: "conjunct",
      bodies: ["sun", "galactic center"],
    };
    const orbital: AspectBodies = {
      aspect: "square",
      bodies: ["mars", "mars north node"],
    };

    service.detect({
      currentAspectBodies: [kept, point, orbital, kept2],
      minute,
      previousAspectBodies: [orbital, kept],
    });

    expect(detect).toHaveBeenCalledWith({
      currentAspectBodies: [kept, kept2],
      minute,
      previousAspectBodies: [kept],
    });
  });

  describe("detectProgressive", () => {
    /** Each boundary as its compound, its phase and the hour it falls on. */
    type Boundary = readonly [
      compound: string,
      phase: "dissolving" | "forming",
      hour: number,
    ];

    const STELLIUM = "Mars, Moon, Sun stellium";
    const FOUR_BODIES = "Mars, Moon, Sun, Venus stellium";
    const T_SQUARE = "Mars, Moon, Sun t-square";

    const at = (hour: number): moment.Moment =>
      moment.utc("2026-01-15T00:00:00.000Z").add(hour, "hours");

    const boundaryOf = ([
      compound,
      phase,
      hour,
    ]: Boundary): DetectedCalendarEvent => {
      const note = compound === T_SQUARE ? " (Mars focal)" : "";

      return {
        description: `${compound} ${phase}${note}`,
        end: at(hour),
        start: at(hour),
        summary: `${compound}${note}`,
        tags: [
          "Compound Aspect",
          phase === "forming" ? "Forming" : "Dissolving",
        ],
      };
    };

    it.each<{
      boundaries: Boundary[];
      name: string;
      spans: [compound: string, start: number, end: number][];
    }>([
      { boundaries: [], name: "nothing from no events", spans: [] },
      {
        boundaries: [
          [T_SQUARE, "forming", 0],
          [T_SQUARE, "dissolving", 5],
        ],
        name: "a compound without its phase or focal note",
        spans: [[T_SQUARE, 0, 5]],
      },
      {
        boundaries: [
          [STELLIUM, "forming", 0],
          [STELLIUM, "forming", 0],
          [STELLIUM, "dissolving", 5],
          [STELLIUM, "dissolving", 5],
          [STELLIUM, "forming", 30],
          [STELLIUM, "dissolving", 42],
        ],
        name: "each occurrence once when its boundaries repeat",
        spans: [
          [STELLIUM, 0, 5],
          [STELLIUM, 30, 42],
        ],
      },
      {
        boundaries: [
          [STELLIUM, "forming", 0],
          [FOUR_BODIES, "forming", 1],
          [T_SQUARE, "forming", 2],
          [STELLIUM, "dissolving", 3],
          [FOUR_BODIES, "dissolving", 4],
          [T_SQUARE, "dissolving", 5],
        ],
        name: "overlapping compounds apart",
        spans: [
          [STELLIUM, 0, 3],
          [FOUR_BODIES, 1, 4],
          [T_SQUARE, 2, 5],
        ],
      },
      {
        boundaries: [
          [STELLIUM, "forming", 0],
          [STELLIUM, "forming", 24],
          [STELLIUM, "dissolving", 48],
        ],
        name: "no forming to a later occurrence's dissolving",
        spans: [[STELLIUM, 24, 48]],
      },
      {
        boundaries: [
          [STELLIUM, "forming", 0],
          [STELLIUM, "dissolving", 0],
        ],
        name: "nothing that dissolves the minute it forms",
        spans: [],
      },
      {
        boundaries: [
          [STELLIUM, "dissolving", 0],
          [STELLIUM, "forming", 5],
        ],
        name: "nothing that dissolves before it forms",
        spans: [],
      },
      {
        boundaries: [
          [STELLIUM, "forming", 0],
          [FOUR_BODIES, "dissolving", 5],
        ],
        name: "nothing between different bodies",
        spans: [],
      },
    ])("spans $name", async ({ boundaries, spans }) => {
      const { instance } = await build();

      expect(
        instance.detectProgressive(
          boundaries.map((entry) => boundaryOf(entry)),
        ),
      ).toStrictEqual(
        spans.map(([compound, start, end]) => ({
          description: compound,
          end: at(end),
          start: at(start),
          summary: boundaryOf([compound, "forming", start]).summary,
          tags: ["Compound Aspect"],
        })),
      );
    });

    it("warns about a boundary left unpaired", async () => {
      const { instance, logger } = await build();

      instance.detectProgressive([boundaryOf([STELLIUM, "forming", 0])]);

      expect(logger.warn).toHaveBeenCalledExactlyOnceWith(
        "🔀 Unpaired progressive events",
        undefined,
        expect.objectContaining({ label: STELLIUM, unpairedBeginnings: 1 }),
      );
    });

    it("leaves the events of other aspects alone", async () => {
      const { instance } = await build();
      const simple = (
        [
          [STELLIUM, "forming", 0],
          [STELLIUM, "dissolving", 5],
        ] as const
      ).map((entry) => ({
        ...boundaryOf(entry),
        tags: [
          "Simple Aspect",
          entry[1] === "forming" ? "Forming" : "Dissolving",
        ],
      }));

      expect(instance.detectProgressive(simple)).toStrictEqual([]);
    });
  });
});
