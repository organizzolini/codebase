import { Injectable } from "@nestjs/common";
import _ from "lodash";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { symbolByBody } from "../../../../../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import { ProgressiveUtilitiesService } from "../../../../../../../progressive-utilities/progressive-utilities.service";
import { PHASE_WORD_PATTERN } from "../../../../aspects.constants";
import { AspectEventFormattingService } from "../../../aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.service";
import { CompoundShapesService } from "../compound-shapes/compound-shapes.service";

import { POLYGRAM_ASPECTS } from "./polygram-aspects.constants";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { CompositeAspectDetectorArguments } from "../../../../aspects.types";
import type { ShapeBoundary } from "../compound-shapes/compound-shapes.types";
import type { Polygram } from "./polygram-aspects.types";

/**
 * Detects and pairs the star patterns, pentagrams of five bodies and hexagrams
 * of six, from simple-aspect snapshots.
 */
@Injectable()
export class PolygramAspectsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly aspectEventFormattingService: AspectEventFormattingService,
    private readonly compoundShapesService: CompoundShapesService,
    private readonly ephemerisConstantsService: EphemerisConstantsService,
    private readonly progressiveUtilitiesService: ProgressiveUtilitiesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Builds the event of a star forming or dissolving. */
  private buildBoundaryEvent(
    polygram: Polygram,
    boundary: ShapeBoundary<string>,
  ): DetectedCalendarEvent {
    const { bodies, name, phase, timestamp } = boundary;
    const names = _.sortBy(
      bodies.map((body) =>
        this.ephemerisConstantsService.bodyDisplayName(body),
      ),
    );
    const symbols = bodies.map((body) => symbolByBody[body]).join("");
    const title = `${names.join(", ")} ${name}`;

    return {
      description: `${title} ${phase}`,
      end: timestamp,
      start: timestamp,
      summary: `${polygram.symbol}${symbols} ${title}`,
      tags: [
        "Astronomy",
        "Astrology",
        "Compound Aspect",
        polygram.aspectTag,
        _.startCase(name),
        _.startCase(phase),
        ...names,
      ],
    };
  }

  // 🌎 Public Methods

  /** The stars that formed or dissolved between two snapshots of the aspects. */
  detect(args: CompositeAspectDetectorArguments): DetectedCalendarEvent[] {
    return POLYGRAM_ASPECTS.flatMap((polygram) =>
      this.compoundShapesService
        .detect({ ...args, shapes: [polygram.shape] })
        .map((boundary) => this.buildBoundaryEvent(polygram, boundary)),
    );
  }

  /** Spans from each star's forming to its dissolving. */
  detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] {
    return POLYGRAM_ASPECTS.flatMap(({ aspectTag }) =>
      Object.entries(
        _.groupBy(
          events.filter((event) => event.tags.includes(aspectTag)),
          (event) => event.description.replace(PHASE_WORD_PATTERN, ""),
        ),
      ).flatMap(([title, boundaries]) =>
        this.progressiveUtilitiesService
          .pairCompoundBoundaries(boundaries, `${aspectTag} ${title}`)
          .map(([forming, dissolving]) =>
            this.aspectEventFormattingService.buildProgressiveCompoundEvent({
              dissolving,
              forming,
            }),
          ),
      ),
    );
  }
}
