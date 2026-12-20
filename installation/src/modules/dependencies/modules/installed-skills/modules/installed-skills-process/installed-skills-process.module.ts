import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { InstalledSkillsProcessService } from "./installed-skills-process.service";

/** Provides process execution in the workspace root for installed-skills checks and restores. */
@Module({
  controllers: [],
  exports: [InstalledSkillsProcessService],
  imports: [ProcessesModule],
  providers: [InstalledSkillsProcessService],
})
export class InstalledSkillsProcessModule {}
