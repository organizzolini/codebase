import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { InstalledSkillsCommand } from "./installed-skills.command";
import { InstalledSkillsService } from "./installed-skills.service";
import { InstalledSkillsProcessModule } from "./modules/installed-skills-process/installed-skills-process.module";

/**
 * Provides the installed-skills command, which checks and restores the skills
 * `skills-lock.json` declares. Not part of `setup`: it runs from `postinstall`,
 * the session hook, and its own Nx target. `ConfigService` comes from the
 * global `ConfigModule`.
 */
@Module({
  controllers: [],
  exports: [InstalledSkillsCommand, InstalledSkillsService],
  imports: [InstalledSkillsProcessModule, LoggerModule],
  providers: [InstalledSkillsCommand, InstalledSkillsService],
})
export class InstalledSkillsModule {}
