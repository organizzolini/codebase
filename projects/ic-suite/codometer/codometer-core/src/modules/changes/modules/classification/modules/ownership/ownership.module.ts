import { Module } from "@nestjs/common";

import { OwnershipService } from "./ownership.service";

/** Ownership module: says which items a file belongs to. */
@Module({
  controllers: [],
  exports: [OwnershipService],
  imports: [],
  providers: [OwnershipService],
})
export class OwnershipModule {}
