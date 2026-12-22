import moment from "moment-timezone";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  COMPOSITE_ASPECT_DETECTORS_TOKEN,
  COMPOSITE_PROGRESSIVE_ASPECT_DETECTORS_TOKEN,
} from "../../aspects.constants";

import { CompositeAspectsService } from "./composite-aspects.service";

import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";
import type {
  AspectBodies,
  CompositeAspectDetector,
  ProgressiveAspectDetector,
} from "../../aspects.types";

describe(CompositeAspectsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CompositeAspectsService, {
      providers: [
        { provide: COMPOSITE_ASPECT_DETECTORS_TOKEN, useValue: [] },
        { provide: COMPOSITE_PROGRESSIVE_ASPECT_DETECTORS_TOKEN, useValue: [] },
      ],
    });

    expect(instance).toBeInstanceOf(CompositeAspectsService);
  });

  it("runs no detector while the compound aspects stand unchanged", () => {
    const detect = vi
      .fn<CompositeAspectDetector["detect"]>()
      .mockReturnValue([]);
    const service = new CompositeAspectsService([{ detect }], []);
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

  it("deduplicates compound events emitted under different body orderings", () => {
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
    const service = new CompositeAspectsService([detector, detector], []);

    expect(
      service.detect({
        currentAspectBodies: [{ aspect: "trine", bodies: ["moon", "sun"] }],
        minute,
        previousAspectBodies: [],
      }),
    ).toStrictEqual([kite(["Moon", "Mars", "Jupiter", "Venus"])]);
  });

  it("aggregates progressive events across composite detectors", () => {
    const minute = moment.utc("2026-01-21T12:00:00Z");
    const span: DetectedCalendarEvent = {
      description: "Grand Trine",
      end: minute,
      start: minute,
      summary: "Grand Trine",
      tags: ["Astronomy", "Astrology", "Compound Aspect"],
    };
    const progressiveDetector: ProgressiveAspectDetector = {
      detectProgressive: vi
        .fn<ProgressiveAspectDetector["detectProgressive"]>()
        .mockReturnValue([span]),
    };
    const service = new CompositeAspectsService([], [progressiveDetector]);

    expect(service.detectProgressive([])).toStrictEqual([span]);
  });

  it("hands the detectors only the compound bodies' aspects", () => {
    const minute = moment.utc("2026-10-20T12:00:00Z");
    const detect = vi
      .fn<CompositeAspectDetector["detect"]>()
      .mockReturnValue([]);
    const service = new CompositeAspectsService([{ detect }], []);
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
});
