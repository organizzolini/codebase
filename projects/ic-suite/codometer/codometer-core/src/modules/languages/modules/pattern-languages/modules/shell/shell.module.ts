import { Module } from "@nestjs/common";

import { SourceFilesModule } from "../../../../../discovery/modules/source-files/source-files.module";

import { ShellService } from "./shell.service";

/**
 * NestJS module that provides Shell source analysis.
 */
@Module({
  controllers: [],
  exports: [ShellService],
  imports: [SourceFilesModule],
  providers: [ShellService],
})
export class ShellModule {}
