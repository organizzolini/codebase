import { Module } from "@nestjs/common";

import { OptionsModule } from "../../../options/options.module";
import { ProjectsModule } from "../../../plugin/modules/projects/projects.module";
import { GeneratorModule } from "../../generator.module";

import { BootstrapService } from "./bootstrap.service";

/** Provides the emit and link of the generator plugin at install time. */
@Module({
  controllers: [],
  exports: [BootstrapService],
  imports: [GeneratorModule, OptionsModule, ProjectsModule],
  providers: [BootstrapService],
})
export class BootstrapModule {}
