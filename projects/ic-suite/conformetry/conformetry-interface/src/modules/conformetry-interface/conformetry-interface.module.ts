import { Module } from "@nestjs/common";

import { ConformetryInterfaceService } from "./conformetry-interface.service";

/**
 * TODO: Document the conformetryCore module.
 */
@Module({
  controllers: [],
  exports: [ConformetryInterfaceService],
  imports: [],
  providers: [ConformetryInterfaceService],
})
export class ConformetryInterfaceModule {}
