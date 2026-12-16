import { Module } from "@nestjs/common";

import { CodependixInterfaceService } from "./codependix-interface.service";

/**
 * Empty on purpose: it only provides `CodependixInterfaceService`, which the
 * conformetry template requires of every project.
 */
@Module({
  controllers: [],
  exports: [CodependixInterfaceService],
  imports: [],
  providers: [CodependixInterfaceService],
})
export class CodependixInterfaceModule {}
