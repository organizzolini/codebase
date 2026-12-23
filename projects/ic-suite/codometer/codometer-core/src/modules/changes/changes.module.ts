import { Module } from "@nestjs/common";

import { ChangesService } from "./changes.service";
import { ItemsModule } from "./modules/items/items.module";
import { SnapshotsModule } from "./modules/snapshots/snapshots.module";

/**
 * Changes module: says what a branch changed.
 */
@Module({
  controllers: [],
  exports: [ChangesService],
  imports: [ItemsModule, SnapshotsModule],
  providers: [ChangesService],
})
export class ChangesModule {}
