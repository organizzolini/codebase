import { ConfigurationModule } from "@codometer/input";
import { Module } from "@nestjs/common";

import { ComparedProjectsService } from "./compared-projects.service";

/** Provides which projects a change report can be made of. */
@Module({
  controllers: [],
  exports: [ComparedProjectsService],
  imports: [ConfigurationModule],
  providers: [ComparedProjectsService],
})
export class ComparedProjectsModule {}
