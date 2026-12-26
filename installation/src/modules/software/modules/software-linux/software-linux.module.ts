import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { ReleaseArchivesModule } from "../../../release-archives/release-archives.module";
import { SoftwareDatabaseModule } from "../software-database/software-database.module";
import { SoftwarePythonModule } from "../software-python/software-python.module";

import { SoftwareLinuxService } from "./software-linux.service";

/** Provides the software linux installer. */
@Module({
  controllers: [],
  exports: [SoftwareLinuxService],
  imports: [
    LoggerModule,
    ProcessesModule,
    ReleaseArchivesModule,
    SoftwarePythonModule,
    SoftwareDatabaseModule,
  ],
  providers: [SoftwareLinuxService],
})
export class SoftwareLinuxModule {}
