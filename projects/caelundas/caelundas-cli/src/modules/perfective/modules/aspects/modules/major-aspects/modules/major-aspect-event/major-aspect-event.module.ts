import { Module } from "@nestjs/common";

import { AspectsUtilitiesModule } from "../../../aspects-utilities/aspects-utilities.module";

import { MajorAspectEventService } from "./major-aspect-event.service";

/**
 * NestJS module providing MajorAspectEventService. Exports {@link MajorAspectEventService}.
 */
@Module({
  controllers: [],
  exports: [MajorAspectEventService],
  imports: [AspectsUtilitiesModule],
  providers: [MajorAspectEventService],
})
export class MajorAspectEventModule {}
