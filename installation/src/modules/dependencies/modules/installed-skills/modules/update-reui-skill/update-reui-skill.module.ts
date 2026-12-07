import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { UpdateReuiSkillCommand } from "./update-reui-skill.command";
import { UpdateReuiSkillService } from "./update-reui-skill.service";

/** Provides the command that refreshes the vendored ReUI skill. */
@Module({
  controllers: [],
  exports: [UpdateReuiSkillCommand, UpdateReuiSkillService],
  imports: [LoggerModule],
  providers: [UpdateReuiSkillCommand, UpdateReuiSkillService],
})
export class UpdateReuiSkillModule {}
