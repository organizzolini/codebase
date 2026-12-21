import { Module } from "@nestjs/common";

import { InputSchemaService } from "./input-schema.service";

/**
 * Describes a generator's inputs from its schema.
 *
 * Shared by the facade, which describes inputs for a host, and by the input
 * resolution and prompting that read the same description.
 */
@Module({
  controllers: [],
  exports: [InputSchemaService],
  imports: [],
  providers: [InputSchemaService],
})
export class InputSchemaModule {}
