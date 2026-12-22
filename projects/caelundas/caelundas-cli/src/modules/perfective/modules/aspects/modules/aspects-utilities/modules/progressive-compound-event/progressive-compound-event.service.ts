import { Injectable } from "@nestjs/common";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { AspectEventFormattingService } from "../aspect-event-formatting/aspect-event-formatting.service";

/**
 * TODO: Document the progressiveCompoundEvent service.
 */
@Injectable()
export class ProgressiveCompoundEventService extends AspectEventFormattingService {
  // 🏗 Dependency Injection

  constructor(ephemerisConstantsService: EphemerisConstantsService) {
    super(ephemerisConstantsService);
  }
  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods
}
