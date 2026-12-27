import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { aspectBodies } from "../../aspects.constants";
import { AspectsUtilitiesService } from "../aspects-utilities/aspects-utilities.service";
import { AspectCalculationSupportService } from "../aspects-utilities/modules/aspect-calculation-support/aspect-calculation-support.service";
import { AspectEventFormattingService } from "../aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.service";
import { ProgressiveAspectService } from "../aspects-utilities/modules/progressive-aspect/progressive-aspect.service";

import {
  SIMPLE_ASPECT_FAMILIES,
  SYMBOL_BY_SIMPLE_ASPECT,
} from "./simple-aspects.constants";

import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";
import type {
  AspectBodies,
  BodyPairMinute,
  SimpleAspectDetectorArguments,
} from "../../aspects.types";

/**
 * Detects the aspects between two bodies: major, minor and specialty. Orbs and
 * angles come from {@link AspectsUtilitiesService}.
 */
@Injectable()
export class SimpleAspectsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    private readonly aspectCalculationSupportService: AspectCalculationSupportService,
    private readonly aspectEventFormattingService: AspectEventFormattingService,
    private readonly aspectsUtilitiesService: AspectsUtilitiesService,
    private readonly progressiveAspectService: ProgressiveAspectService,
  ) {
    this.logger.setContext(SimpleAspectsService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The events one pair has at a minute, at most one from each family. */
  private detectForPair(pair: BodyPairMinute): DetectedCalendarEvent[] {
    const { body1, body2, minute, ...rest } = pair;
    const [body1LongitudesWindow, body2LongitudesWindow] = [
      this.aspectCalculationSupportService.getLongitudesWindowForBody({
        ...rest,
        body: body1,
        minute,
      }),
      this.aspectCalculationSupportService.getLongitudesWindowForBody({
        ...rest,
        body: body2,
        minute,
      }),
    ];

    return SIMPLE_ASPECT_FAMILIES.flatMap(({ aspects, aspectTag }) => {
      const found = this.aspectsUtilitiesService.findAspectPhase({
        aspects,
        body1LongitudesWindow,
        body2LongitudesWindow,
      });

      return found === null
        ? []
        : [
            this.aspectEventFormattingService.assembleSimpleAspectEvent({
              aspectName: found.aspect,
              aspectSymbol: SYMBOL_BY_SIMPLE_ASPECT[found.aspect],
              aspectTag,
              body1,
              body2,
              log: (message, data) => {
                this.logger.info(message, undefined, data);
              },
              phase: found.phase,
              timestamp: minute,
            }),
          ];
    });
  }

  // 🌎 Public Methods

  /** The aspects forming, exact or dissolving at a minute, between every tracked pair. */
  detect(args: SimpleAspectDetectorArguments): DetectedCalendarEvent[] {
    const { bodies = aspectBodies, coordinateEphemerisByBody, minute } = args;

    return AspectsUtilitiesService.scanUniqueBodyPairsAtMinute({
      bodies,
      coordinateEphemerisByBody,
      detect: (pair) => this.detectForPair(pair),
      minute,
    }).flat();
  }

  /** The aspects in orb at this minute and the one before, to seed a sweep. */
  detectActive(args: SimpleAspectDetectorArguments): AspectBodies[] {
    const { bodies = aspectBodies, coordinateEphemerisByBody, minute } = args;

    return SIMPLE_ASPECT_FAMILIES.flatMap(({ aspects }) =>
      this.aspectsUtilitiesService.getActiveAspectBodies({
        aspects,
        bodies,
        getLongitudesWindow: (window) =>
          this.aspectCalculationSupportService.getLongitudesWindowForBody({
            ...window,
            coordinateEphemerisByBody,
          }),
        minute,
      }),
    );
  }

  /** Spans from each aspect's forming to its dissolving. */
  detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] {
    return SIMPLE_ASPECT_FAMILIES.flatMap(({ aspects, aspectTag }) =>
      this.progressiveAspectService.buildSpans({
        aspects,
        aspectTag,
        bodies: aspectBodies,
        events,
      }),
    );
  }
}
