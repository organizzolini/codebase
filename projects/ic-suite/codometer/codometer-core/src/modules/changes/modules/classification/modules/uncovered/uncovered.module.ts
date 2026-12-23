import { Module } from "@nestjs/common";

import { ContentsModule } from "../contents/contents.module";
import { OwnershipModule } from "../ownership/ownership.module";

import { UncoveredService } from "./uncovered.service";

/**
 * Uncovered module: says which changed files no row accounts for.
 */
@Module({
  controllers: [],
  exports: [UncoveredService],
  imports: [ContentsModule, OwnershipModule],
  providers: [UncoveredService],
})
export class UncoveredModule {}
