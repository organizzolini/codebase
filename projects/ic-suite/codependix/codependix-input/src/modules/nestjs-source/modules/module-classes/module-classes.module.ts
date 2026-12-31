import { Module } from "@nestjs/common";

import { NestjsSourceModule } from "../../nestjs-source.module";

import { ModuleClassesService } from "./module-classes.service";

/** Provides the module classes of a project, imported. */
@Module({
  controllers: [],
  exports: [ModuleClassesService],
  imports: [NestjsSourceModule],
  providers: [ModuleClassesService],
})
export class ModuleClassesModule {}
