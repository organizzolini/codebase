import { Module } from "@nestjs/common";

import { NumbersModule } from "../numbers/numbers.module";
import { RequestsModule } from "../requests/requests.module";

import { NumberResolver } from "./number.resolver";
import { NumberService } from "./number.service";

/**
 * Number module: everything one number's page shows.
 */
@Module({
  controllers: [],
  exports: [NumberService],
  imports: [NumbersModule, RequestsModule],
  providers: [NumberResolver, NumberService],
})
export class NumberModule {}
