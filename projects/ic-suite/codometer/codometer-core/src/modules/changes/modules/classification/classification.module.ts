import { Module } from "@nestjs/common";

import { ItemsModule } from "../items/items.module";

import { ClassificationService } from "./classification.service";
import { DecisionsModule } from "./modules/decisions/decisions.module";
import { PairingModule } from "./modules/pairing/pairing.module";
import { UncoveredModule } from "./modules/uncovered/uncovered.module";

/**
 * Classification module: says what happened to each item between two sides.
 */
@Module({
  controllers: [],
  exports: [ClassificationService],
  imports: [UncoveredModule, DecisionsModule, ItemsModule, PairingModule],
  providers: [ClassificationService],
})
export class ClassificationModule {}
