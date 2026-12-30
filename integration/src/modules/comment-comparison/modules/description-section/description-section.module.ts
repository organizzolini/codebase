import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { DescriptionSectionService } from "./description-section.service";

/** Provides what takes a tool's old section out of a description. */
@Module({
  controllers: [],
  exports: [DescriptionSectionService],
  imports: [ProcessesModule],
  providers: [DescriptionSectionService],
})
export class DescriptionSectionModule {}
