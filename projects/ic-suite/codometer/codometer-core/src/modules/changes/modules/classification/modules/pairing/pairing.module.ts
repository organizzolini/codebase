import { Module } from "@nestjs/common";

import { ItemsModule } from "../../../items/items.module";
import { ContentsModule } from "../contents/contents.module";
import { LinesModule } from "../lines/lines.module";
import { OwnershipModule } from "../ownership/ownership.module";

import { PairingService } from "./pairing.service";

/**
 * Pairing module: says which item of one side is which item of the other.
 */
@Module({
  controllers: [],
  exports: [PairingService],
  imports: [ContentsModule, LinesModule, ItemsModule, OwnershipModule],
  providers: [PairingService],
})
export class PairingModule {}
