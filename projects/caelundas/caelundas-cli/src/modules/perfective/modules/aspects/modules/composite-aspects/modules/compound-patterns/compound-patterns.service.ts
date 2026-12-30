import { Inject, Injectable } from "@nestjs/common";
import _ from "lodash";

import { AspectEventFormattingService } from "../../../aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.service";
import { CompoundShapesService } from "../compound-shapes/compound-shapes.service";

import { COMPOUND_PATTERNS } from "./compound-patterns.constants";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { CompositeAspectDetectorArguments } from "../../../../aspects.types";

/**
 * Detects the declared patterns of three to six bodies from simple-aspect
 * snapshots.
 */
@Injectable()
export class CompoundPatternsService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(AspectEventFormattingService)
    private readonly aspectEventFormattingService: AspectEventFormattingService,
    @Inject(CompoundShapesService)
    private readonly compoundShapesService: CompoundShapesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** The patterns that formed or dissolved between two snapshots of the aspects. */
  detect(args: CompositeAspectDetectorArguments): DetectedCalendarEvent[] {
    return this.compoundShapesService
      .detect({ ...args, shapes: COMPOUND_PATTERNS })
      .map(({ bodies, focalBody, phase, shape, timestamp }) =>
        this.aspectEventFormattingService.buildCompoundBoundaryEvent({
          bodies: _.sortBy(
            bodies,
            (body) => shape.drawsFocalLast === true && body === focalBody,
          ),
          focalBody,
          name: shape.name,
          phase,
          symbol: shape.symbol,
          tags: [shape.aspectTag, _.startCase(shape.name)],
          timestamp,
        }),
      );
  }
}
