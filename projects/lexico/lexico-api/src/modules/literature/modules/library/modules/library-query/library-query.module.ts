import { Module } from "@nestjs/common";

import { LiteratureMappingModule } from "../../../literature-mapping/literature-mapping.module";

import { LibraryQueryService } from "./library-query.service";

/** Provides the parsing and shaping of library queries. */
@Module({
  controllers: [],
  exports: [LibraryQueryService],
  imports: [LiteratureMappingModule],
  providers: [LibraryQueryService],
})
export class LibraryQueryModule {}
