import { Module } from "@nestjs/common";

import { ContentsModule } from "../contents/contents.module";
import { OwnershipModule } from "../ownership/ownership.module";

import { UnlistedService } from "./unlisted.service";

/**
 * Unlisted module: says which changed files no row accounts for.
 */
@Module({
  controllers: [],
  exports: [UnlistedService],
  imports: [ContentsModule, OwnershipModule],
  providers: [UnlistedService],
})
export class UnlistedModule {}
