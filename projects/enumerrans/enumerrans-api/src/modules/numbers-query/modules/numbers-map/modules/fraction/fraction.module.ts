import { Module } from "@nestjs/common";

import { FractionService } from "./fraction.service";

/**
 * Fraction module: range bounds compared as exact fractions.
 */
@Module({
  controllers: [],
  exports: [FractionService],
  imports: [],
  providers: [FractionService],
})
export class FractionModule {}
