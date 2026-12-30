import { Injectable } from "@nestjs/common";
import _ from "lodash";

import { LoggerService } from "@codebase/observability";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { ProgressiveUtilitiesService } from "../../../../../../../progressive-utilities/progressive-utilities.service";
import { PHASE_WORD_PATTERN } from "../../../../aspects.constants";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";

/**
 * Builds the spans of the aspects between two bodies, for every family.
 */
@Injectable()
export class ProgressiveAspectService {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    private readonly ephemerisConstantsService: EphemerisConstantsService,
    private readonly progressiveUtilitiesService: ProgressiveUtilitiesService,
  ) {
    this.logger.setContext(ProgressiveAspectService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Pairs the forming and dissolving events of each two bodies' aspect into
   * spans, for the aspects of one family.
   */
  buildSpans(args: {
    aspects: readonly string[];
    aspectTag: string;
    bodies: readonly string[];
    events: DetectedCalendarEvent[];
  }): DetectedCalendarEvent[] {
    const { aspects, aspectTag, bodies, events } = args;
    const bodyLabels = new Set(
      bodies.map((body) =>
        this.ephemerisConstantsService.bodyDisplayName(body),
      ),
    );
    const aspectLabels = new Set(aspects.map((aspect) => _.startCase(aspect)));
    /** The event's two bodies in name order, then its aspect. */
    const labelsOf = ({ tags }: DetectedCalendarEvent): string[] => [
      ..._.sortBy(tags.filter((tag) => bodyLabels.has(tag))),
      ...tags.filter((tag) => aspectLabels.has(tag)),
    ];
    const groups = _.groupBy(
      events.filter((event) => event.tags.includes(aspectTag)),
      (event) => labelsOf(event).join("-"),
    );

    return Object.entries(groups).flatMap(([key, group]) => {
      const [first] = group;
      const labels = group.slice(0, 1).flatMap((event) => labelsOf(event));
      if (labels.length !== 3) {
        this.logger.warn(
          "📐 Skipping aspect events that do not name two bodies and an aspect",
          undefined,
          { aspectTag, events: group.length, sample: first?.tags },
        );
        return [];
      }
      const withTag = (tag: string): DetectedCalendarEvent[] =>
        group.filter((event) => event.tags.includes(tag));

      return this.progressiveUtilitiesService
        .pairProgressiveEvents(
          withTag("Forming"),
          withTag("Dissolving"),
          `${aspectTag.toLowerCase()} ${key}`,
        )
        .map(([beginning, ending]) => ({
          description: beginning.description.replace(PHASE_WORD_PATTERN, ""),
          end: ending.start,
          start: beginning.start,
          summary: beginning.summary.replace(PHASE_WORD_PATTERN, ""),
          tags: [
            "Astronomy",
            "Astrology",
            "Simple Aspect",
            aspectTag,
            ...labels,
          ],
        }));
    });
  }
}
