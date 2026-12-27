import { Module } from "@nestjs/common";

import { AspectsUtilitiesModule } from "../aspects-utilities/aspects-utilities.module";
import { ProgressiveAspectModule } from "../aspects-utilities/modules/progressive-aspect/progressive-aspect.module";

import { SimpleAspectsService } from "./simple-aspects.service";

/**
 * NestJS module for the aspects between two bodies.
 * Exports {@link SimpleAspectsService} which detects the major, minor and
 * specialty aspects.
 */
@Module({
  controllers: [],
  exports: [SimpleAspectsService],
  imports: [AspectsUtilitiesModule, ProgressiveAspectModule],
  providers: [SimpleAspectsService],
})
export class SimpleAspectsModule {}
