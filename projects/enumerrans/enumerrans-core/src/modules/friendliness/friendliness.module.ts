import { Module } from "@nestjs/common";

import { SievesModule } from "../sieves/sieves.module";

import { FriendlinessService } from "./friendliness.service";

/**
 * Hosts the friendliness of each number.
 */
@Module({
  controllers: [],
  exports: [FriendlinessService],
  imports: [SievesModule],
  providers: [FriendlinessService],
})
export class FriendlinessModule {}
