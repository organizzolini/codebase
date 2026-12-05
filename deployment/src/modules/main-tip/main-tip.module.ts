import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { MainTipService } from "./main-tip.service";

/** Provides the check every release step that pushes to `main` makes first. */
@Module({
  controllers: [],
  exports: [MainTipService],
  imports: [ProcessesModule],
  providers: [MainTipService],
})
export class MainTipModule {}
