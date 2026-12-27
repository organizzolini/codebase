import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { AspectsService } from "./aspects.service";
import { AspectEdgesModule } from "./modules/aspect-edges/aspect-edges.module";
import { AspectScheduleModule } from "./modules/aspect-schedule/aspect-schedule.module";
import { AspectsUtilitiesModule } from "./modules/aspects-utilities/aspects-utilities.module";
import { CompositeAspectsModule } from "./modules/composite-aspects/composite-aspects.module";
import { DeclinationAspectsModule } from "./modules/declination-aspects/declination-aspects.module";
import { SimpleAspectsModule } from "./modules/simple-aspects/simple-aspects.module";

/**
 * NestJS module for astronomical aspect detection.
 * Orchestrates all aspect-type sub-modules and exports {@link AspectsService} which
 * composes 2-body and multi-body pattern detection across the full aspect taxonomy.
 */
@Module({
  controllers: [],
  exports: [AspectsService, DeclinationAspectsModule],
  imports: [
    LoggerModule,
    AspectsUtilitiesModule,
    AspectEdgesModule,
    AspectScheduleModule,
    CompositeAspectsModule,
    DeclinationAspectsModule,
    SimpleAspectsModule,
  ],
  providers: [AspectsService],
})
export class AspectsModule {}
