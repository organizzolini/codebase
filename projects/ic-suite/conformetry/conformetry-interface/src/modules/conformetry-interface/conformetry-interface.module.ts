import { Module } from "@nestjs/common";

import { ConformetryInterfaceService } from "./conformetry-interface.service";

/**
 * Empty on purpose: it only provides `ConformetryInterfaceService`, which the
 * conformetry template requires of every project.
 */
@Module({
  controllers: [],
  exports: [ConformetryInterfaceService],
  imports: [],
  providers: [ConformetryInterfaceService],
})
export class ConformetryInterfaceModule {}
