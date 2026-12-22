import { Module } from "@nestjs/common";

import { NumbersModule } from "../numbers/numbers.module";

import { NumberResolver } from "./number.resolver";
import { NumberService } from "./number.service";

/**
 * Number module: everything one number's page shows.
 */
@Module({
  controllers: [],
  exports: [NumberService],
  imports: [NumbersModule],
  providers: [NumberResolver, NumberService],
})
export class NumberModule {}
