import { Module } from "@nestjs/common";

import { TypescriptModule } from "../../../typescript/typescript.module";

import { ModuleDeclarationsService } from "./module-declarations.service";

/** Provides the module classes a file declares, read from its text. */
@Module({
  controllers: [],
  exports: [ModuleDeclarationsService],
  imports: [TypescriptModule],
  providers: [ModuleDeclarationsService],
})
export class ModuleDeclarationsModule {}
