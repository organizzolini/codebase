import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { ReleaseArchivesModule } from "../../../release-archives/release-archives.module";
import { SoftwareBrewModule } from "../software-brew/software-brew.module";
import { SoftwareDatabaseModule } from "../software-database/software-database.module";

import { SoftwareGoToolsModule } from "./modules/software-go-tools/software-go-tools.module";
import { SoftwareHelmPluginsModule } from "./modules/software-helm-plugins/software-helm-plugins.module";
import { SoftwareNamedService } from "./software-named.service";

/** Provides the software named installer. */
@Module({
  controllers: [],
  exports: [SoftwareNamedService],
  imports: [
    LoggerModule,
    ProcessesModule,
    ReleaseArchivesModule,
    SoftwareBrewModule,
    SoftwareDatabaseModule,
    SoftwareGoToolsModule,
    SoftwareHelmPluginsModule,
  ],
  providers: [SoftwareNamedService],
})
export class SoftwareNamedModule {}
