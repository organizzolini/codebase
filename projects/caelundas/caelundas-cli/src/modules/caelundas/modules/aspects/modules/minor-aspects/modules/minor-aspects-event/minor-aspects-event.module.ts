import { Module } from "@nestjs/common";

import { AspectsUtilitiesModule } from "../../../aspects-utilities/aspects-utilities.module";

import { MinorAspectsEventService } from "./minor-aspects-event.service";

/**
 * NestJS module providing MinorAspectsEventService. Exports {@link MinorAspectsEventService}.
 */
@Module({
  controllers: [],
  exports: [MinorAspectsEventService],
  imports: [AspectsUtilitiesModule],
  providers: [MinorAspectsEventService],
})
export class MinorAspectsEventModule {}
