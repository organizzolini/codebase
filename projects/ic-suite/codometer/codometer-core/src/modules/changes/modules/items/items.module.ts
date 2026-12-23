import { Module } from "@nestjs/common";

import { SyntaxModule } from "../../../syntax/syntax.module";
import { SnapshotsModule } from "../snapshots/snapshots.module";

import { ItemsService } from "./items.service";
import { NamesModule } from "./modules/names/names.module";
import { ProjectsModule } from "./modules/projects/projects.module";

/**
 * Items module: finds the items a tree declares.
 */
@Module({
  controllers: [],
  exports: [ItemsService],
  imports: [NamesModule, ProjectsModule, SnapshotsModule, SyntaxModule],
  providers: [ItemsService],
})
export class ItemsModule {}
