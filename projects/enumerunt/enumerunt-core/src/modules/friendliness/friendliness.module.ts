import { Module } from "@nestjs/common";

import { FriendlinessService } from "./friendliness.service";

/**
 * Hosts the friendliness of each number.
 */
@Module({
  controllers: [],
  exports: [FriendlinessService],
  imports: [],
  providers: [FriendlinessService],
})
export class FriendlinessModule {}
