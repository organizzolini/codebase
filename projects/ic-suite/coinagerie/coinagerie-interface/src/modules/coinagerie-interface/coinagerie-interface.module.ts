import { Module } from "@nestjs/common";

import { CoinagerieInterfaceService } from "./coinagerie-interface.service";

/**
 * Holds no behavior: coinagerie-interface is the contracts leaf, and its exports
 * are the types, constants, and errors every other coinagerie package shares.
 * The module exists so the package has the same shape as its siblings.
 */
@Module({
  controllers: [],
  exports: [CoinagerieInterfaceService],
  imports: [],
  providers: [CoinagerieInterfaceService],
})
export class CoinagerieInterfaceModule {}
