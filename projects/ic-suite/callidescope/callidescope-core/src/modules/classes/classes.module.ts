import { Module } from "@nestjs/common";

import { ProgramModule } from "../program/program.module";

import { ClassesService } from "./classes.service";
import { ExternalModule } from "./modules/external/external.module";

/**
 * Provides the lookups edge resolution consults for every call site.
 */
@Module({
  controllers: [],
  exports: [ClassesService, ExternalModule],
  imports: [ExternalModule, ProgramModule],
  providers: [ClassesService],
})
export class ClassesModule {}
