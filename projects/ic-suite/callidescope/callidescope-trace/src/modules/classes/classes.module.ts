import { Module } from "@nestjs/common";

import { ExternalModule } from "../external/external.module";

import { ClassesService } from "./classes.service";

/**
 * Provides the lookups edge resolution consults for every call site.
 */
@Module({
  controllers: [],
  exports: [ClassesService, ExternalModule],
  imports: [ExternalModule],
  providers: [ClassesService],
})
export class ClassesModule {}
