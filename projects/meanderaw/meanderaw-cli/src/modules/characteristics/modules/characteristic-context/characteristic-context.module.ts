import { Module } from "@nestjs/common";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";

import { CharacteristicContextService } from "./characteristic-context.service";

/**
 * NestJS module providing CharacteristicContextService. Exports {@link CharacteristicContextService}.
 */
@Module({
  controllers: [],
  exports: [CharacteristicContextService],
  imports: [CodeModule, MatrixModule],
  providers: [CharacteristicContextService],
})
export class CharacteristicContextModule {}
