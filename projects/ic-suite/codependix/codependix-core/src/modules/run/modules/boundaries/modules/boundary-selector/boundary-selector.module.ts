import { Module } from "@nestjs/common";

import { BoundarySelectorService } from "./boundary-selector.service";

/** Decides which nodes a rule's selector claims. */
@Module({
  controllers: [],
  exports: [BoundarySelectorService],
  imports: [],
  providers: [BoundarySelectorService],
})
export class BoundarySelectorModule {}
