import { Module } from "@nestjs/common";

import { InputPromptingModule } from "../input-prompting/input-prompting.module";
import { InputSchemaModule } from "../input-schema/input-schema.module";

import { InputService } from "./input.service";
import { InputOptionsModule } from "./modules/input-options/input-options.module";

/**
 * Owns interactive input resolution.
 *
 * Resolves a generator's inputs from raw arguments, asking for whatever they
 * leave out. `InputOptionsModule` is re-exported for non-interactive hosts,
 * which need option normalization without prompting.
 */
@Module({
  controllers: [],
  exports: [InputOptionsModule, InputService],
  imports: [InputOptionsModule, InputPromptingModule, InputSchemaModule],
  providers: [InputService],
})
export class InputModule {}
