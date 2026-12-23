import { Module } from "@nestjs/common";

import { ItemsModule } from "../items/items.module";

import { ClassificationService } from "./classification.service";
import { DecisionsModule } from "./modules/decisions/decisions.module";
import { OwnershipModule } from "./modules/ownership/ownership.module";
import { PairingModule } from "./modules/pairing/pairing.module";

/**
 * Classification module: says what happened to each item between two sides.
 */
@Module({
  controllers: [],
  exports: [ClassificationService],
  imports: [DecisionsModule, ItemsModule, OwnershipModule, PairingModule],
  providers: [ClassificationService],
})
export class ClassificationModule {}
