import { ConfigurationModule } from "@codometer/input";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { DiscoveryModule } from "../discovery/discovery.module";
import { LanguagesModule } from "../languages/languages.module";

import { MeasureService } from "./measure.service";
import { CustomizationModule } from "./modules/customization/customization.module";
import { InputsModule } from "./modules/inputs/inputs.module";
import { LimitsModule } from "./modules/limits/limits.module";
import { SizeModule } from "./modules/size/size.module";

/**
 * Wires every analyzer a measurement run joins, and the service that joins them.
 *
 * Discovery, language, size, custom counters, and limits; none imports another, so the join lives here.
 */
@Module({
  controllers: [],
  exports: [MeasureService],
  imports: [
    ConfigurationModule,
    CustomizationModule,
    DiscoveryModule,
    InputsModule,
    LanguagesModule,
    LimitsModule,
    LoggerModule,
    SizeModule,
  ],
  providers: [MeasureService],
})
export class MeasureModule {}
