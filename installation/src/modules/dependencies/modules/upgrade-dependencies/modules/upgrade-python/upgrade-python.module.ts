import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { UpgradePythonService } from "./upgrade-python.service";

/** Provides the upgrade of the Python version the workspace runs. */
@Module({
  controllers: [],
  exports: [UpgradePythonService],
  imports: [ProcessesModule],
  providers: [UpgradePythonService],
})
export class UpgradePythonModule {}
