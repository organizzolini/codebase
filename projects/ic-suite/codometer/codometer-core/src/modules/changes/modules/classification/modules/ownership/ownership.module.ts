import { Module } from "@nestjs/common";

import { OwnershipService } from "./ownership.service";

/**
 * TODO: Document the ownership module.
 */
@Module({
  controllers: [],
  exports: [OwnershipService],
  imports: [],
  providers: [OwnershipService],
})
export class OwnershipModule {}
