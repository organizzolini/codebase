import { Module } from "@nestjs/common";

import { InputSchemaModule } from "../input-schema/input-schema.module";

import { InputPromptingService } from "./input-prompting.service";

/**
 * Asks for the inputs and templates a command line left out.
 *
 * Exported for commands that decide whether to ask, and need the picker
 * without input resolution.
 */
@Module({
  controllers: [],
  exports: [InputPromptingService],
  imports: [InputSchemaModule],
  providers: [InputPromptingService],
})
export class InputPromptingModule {}
