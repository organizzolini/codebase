import { Module } from "@nestjs/common";

import { DatabaseModule, SubjectModule } from "@codebase/affirmancy-db";
import { LoggerModule } from "@codebase/observability";

import { InputService } from "./input.service";

/**
 * Owns the input every command shares: its flags, the `AFFIRMANCY_<FLAG>`
 * variables that stand in for them, and the subjects its type and subject
 * slugs name.
 */
@Module({
  controllers: [],
  exports: [InputService],
  imports: [DatabaseModule, LoggerModule, SubjectModule],
  providers: [InputService],
})
export class InputModule {}
