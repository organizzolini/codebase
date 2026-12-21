import { Module } from "@nestjs/common";

import { ParentService } from "./parent.service";

/**
 * Provides resolution of the unit a new module, component or hook nests under.
 */
@Module({
  controllers: [],
  exports: [ParentService],
  imports: [],
  providers: [ParentService],
})
export class ParentModule {}
