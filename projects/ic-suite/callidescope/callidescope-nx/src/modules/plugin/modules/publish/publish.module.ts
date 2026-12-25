import { CallidescopeModule, RunModule } from "@callidescope/core";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { VerdictModule } from "../verdict/verdict.module";

import { PublishService } from "./publish.service";

/** Provides the run that writes report files. */
@Module({
  controllers: [],
  exports: [PublishService],
  imports: [CallidescopeModule, LoggerModule, RunModule, VerdictModule],
  providers: [PublishService],
})
export class PublishModule {}
