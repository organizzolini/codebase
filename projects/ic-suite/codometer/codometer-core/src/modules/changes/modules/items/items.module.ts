import { Module } from "@nestjs/common";

import { SnapshotsModule } from "@codebase/processes";

import { SyntaxModule } from "../../../syntax/syntax.module";
import { ProjectsModule } from "../projects/projects.module";

import { ItemsService } from "./items.service";
import { NamesModule } from "./modules/names/names.module";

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
