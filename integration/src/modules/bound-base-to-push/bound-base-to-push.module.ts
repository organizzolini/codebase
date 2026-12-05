import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { BoundBaseToPushCommand } from "./bound-base-to-push.command";
import { BoundBaseToPushService } from "./bound-base-to-push.service";

/** Provides the command that bounds a push's Nx base to its previous tip. */
@Module({
  controllers: [],
  exports: [BoundBaseToPushCommand, BoundBaseToPushService],
  imports: [LoggerModule, ProcessesModule],
  providers: [BoundBaseToPushCommand, BoundBaseToPushService],
})
export class BoundBaseToPushModule {}
