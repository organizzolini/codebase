import { Module } from "@nestjs/common";

import { QueryInputsService } from "./query-inputs.service";

/** Groups the standard query inputs; provides no runtime behavior yet. */
@Module({
  controllers: [],
  exports: [QueryInputsService],
  imports: [],
  providers: [QueryInputsService],
})
export class QueryInputsModule {}
