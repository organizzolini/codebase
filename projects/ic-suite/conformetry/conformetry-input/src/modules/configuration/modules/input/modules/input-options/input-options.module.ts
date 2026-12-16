import { Module } from "@nestjs/common";

import { InputOptionsService } from "./input-options.service";

/**
 * Parses command-line options into generator inputs.
 *
 * `InputOptionsService` is exported for non-interactive hosts, which need
 * option normalization without prompting.
 */
@Module({
  controllers: [],
  exports: [InputOptionsService],
  imports: [],
  providers: [InputOptionsService],
})
export class InputOptionsModule {}
