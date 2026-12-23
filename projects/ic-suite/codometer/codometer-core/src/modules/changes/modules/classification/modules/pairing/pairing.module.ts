import { Module } from "@nestjs/common";

import { ContentsModule } from "../contents/contents.module";
import { LinesModule } from "../lines/lines.module";

import { PairingService } from "./pairing.service";

/**
 * Pairing module: says which item of one side is which item of the other.
 */
@Module({
  controllers: [],
  exports: [PairingService],
  imports: [ContentsModule, LinesModule],
  providers: [PairingService],
})
export class PairingModule {}
