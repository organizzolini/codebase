import { Module } from "@nestjs/common";

import { CodependixInterfaceService } from "./codependix-interface.service";

/**
 * TODO: Document the codependixCore module.
 */
@Module({
  controllers: [],
  exports: [CodependixInterfaceService],
  imports: [],
  providers: [CodependixInterfaceService],
})
export class CodependixInterfaceModule {}
