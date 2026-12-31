import { Module } from "@nestjs/common";

import { ConfigurationSourcesModule } from "../configuration-sources/configuration-sources.module";
import { TaskOutputsModule } from "../task-outputs/task-outputs.module";

import { ConfigurationInputsService } from "./configuration-inputs.service";

/** Provides what an Nx plugin hashes of its configurations. */
@Module({
  controllers: [],
  exports: [ConfigurationInputsService],
  imports: [ConfigurationSourcesModule, TaskOutputsModule],
  providers: [ConfigurationInputsService],
})
export class ConfigurationInputsModule {}
