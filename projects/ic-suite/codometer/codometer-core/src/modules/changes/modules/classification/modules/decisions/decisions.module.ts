import { Module } from "@nestjs/common";

import { ItemsModule } from "../../../items/items.module";
import { ContentsModule } from "../contents/contents.module";
import { LinesModule } from "../lines/lines.module";
import { OwnershipModule } from "../ownership/ownership.module";

import { DecisionsService } from "./decisions.service";

/**
 * Decisions module: says what happened to each pair of items.
 */
@Module({
  controllers: [],
  exports: [DecisionsService],
  imports: [ContentsModule, LinesModule, OwnershipModule, ItemsModule],
  providers: [DecisionsService],
})
export class DecisionsModule {}
