import { NestjsSourceModule, TypescriptModule } from "@codependix/input";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { NestjsProjectService } from "./nestjs-project.service";

/** Provides NestJS project discovery and container exploration. */
@Module({
  controllers: [],
  exports: [NestjsProjectService],
  imports: [LoggerModule, NestjsSourceModule, TypescriptModule],
  providers: [NestjsProjectService],
})
export class NestjsProjectModule {}
