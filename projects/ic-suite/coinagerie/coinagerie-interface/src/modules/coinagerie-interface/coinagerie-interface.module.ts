import { Module } from "@nestjs/common";

import { CoinagerieInterfaceService } from "./coinagerie-interface.service";

/**
 * Empty on purpose: it only provides `CoinagerieInterfaceService`, which the
 * conformetry template requires of every project.
 */
@Module({
  controllers: [],
  exports: [CoinagerieInterfaceService],
  imports: [],
  providers: [CoinagerieInterfaceService],
})
export class CoinagerieInterfaceModule {}
