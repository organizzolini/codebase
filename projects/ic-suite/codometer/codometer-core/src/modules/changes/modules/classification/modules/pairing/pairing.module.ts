import { Module } from "@nestjs/common";

import { PairingService } from "./pairing.service";

/**
 * TODO: Document the pairing module.
 */
@Module({
  controllers: [],
  exports: [PairingService],
  imports: [],
  providers: [PairingService],
})
export class PairingModule {}
