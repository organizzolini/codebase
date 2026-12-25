import { TagMapService } from "../../src/modules/calendar-events/modules/tag-paths/modules/tag-map/tag-map.service";
import { TagPathsService } from "../../src/modules/calendar-events/modules/tag-paths/tag-paths.service";
import { TagMetadataService } from "../../src/modules/calendar-events/modules/tags/modules/tag-metadata/tag-metadata.service";
import { EphemerisConstantsService } from "../../src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service";

import type { DetectedCalendarEvent } from "../../src/modules/calendar-events/calendar-events.types";

/** What the tag services need, to provide in a testing module. */
export const TAG_PATHS_PROVIDERS = [
  EphemerisConstantsService,
  TagMapService,
  TagMetadataService,
];

/** The bodies an event is classified under. */
export function bodiesOf(event: DetectedCalendarEvent): string[] {
  return buildTagPathsService()
    .classifyEvent(event)
    .flatMap(([field, body]) => (field === "Body" && body ? [body] : []));
}

/** A tag paths service built by hand, for tests that read it outside a module. */
export function buildTagPathsService(): TagPathsService {
  const ephemerisConstantsService = new EphemerisConstantsService();

  return new TagPathsService(
    ephemerisConstantsService,
    new TagMapService(ephemerisConstantsService),
  );
}
