import { AttributePathsService } from "../../src/modules/calendar-events/modules/attribute-paths/attribute-paths.service";
import { AttributeMapService } from "../../src/modules/calendar-events/modules/attribute-paths/modules/attribute-map/attribute-map.service";
import { AttributeMetadataService } from "../../src/modules/calendar-events/modules/attributes/modules/attribute-metadata/attribute-metadata.service";
import { EphemerisConstantsService } from "../../src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service";

import type { DetectedCalendarEvent } from "../../src/modules/calendar-events/calendar-events.types";

/** What the attribute services need, to provide in a testing module. */
export const ATTRIBUTE_PATHS_PROVIDERS = [
  EphemerisConstantsService,
  AttributeMapService,
  AttributeMetadataService,
];

/** The bodies an event is classified under. */
export function bodiesOf(event: DetectedCalendarEvent): string[] {
  return buildAttributePathsService()
    .classifyEvent(event)
    .flatMap(([field, body]) => (field === "Body" && body ? [body] : []));
}

/** An attribute paths service built by hand, for tests that read it outside a module. */
export function buildAttributePathsService(): AttributePathsService {
  const ephemerisConstantsService = new EphemerisConstantsService();

  return new AttributePathsService(
    ephemerisConstantsService,
    new AttributeMapService(ephemerisConstantsService),
  );
}
