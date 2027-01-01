import { Module } from "@nestjs/common";

import { EquationTextService } from "./equation-text.service";

/**
 * Writes expression trees as text.
 */
@Module({
  controllers: [],
  exports: [EquationTextService],
  imports: [],
  providers: [EquationTextService],
})
export class EquationTextModule {}
