import { Module } from "@nestjs/common";

import { ConformetryInterfaceService } from "./conformetry-interface.service";

/**
 * Holds no behavior: conformetry-interface is the contracts leaf, and its exports
 * are the types, constants, and errors every other conformetry package shares.
 * The module exists so the package has the same shape as its siblings.
 */
@Module({
  controllers: [],
  exports: [ConformetryInterfaceService],
  imports: [],
  providers: [ConformetryInterfaceService],
})
export class ConformetryInterfaceModule {}
