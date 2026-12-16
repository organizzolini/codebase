import { Module } from "@nestjs/common";

import { BoundariesService } from "./boundaries.service";
import { BoundaryCyclesModule } from "./modules/boundary-cycles/boundary-cycles.module";
import { BoundarySelectorModule } from "./modules/boundary-selector/boundary-selector.module";

/** Wires rule evaluation together with selection and cycle finding. */
@Module({
  controllers: [],
  exports: [BoundariesService, BoundaryCyclesModule, BoundarySelectorModule],
  imports: [BoundaryCyclesModule, BoundarySelectorModule],
  providers: [BoundariesService],
})
export class BoundariesModule {}
