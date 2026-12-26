import { Module } from "@nestjs/common";

import { DatabaseSeedingModule } from "../database/modules/database-seeding/database-seeding.module";

import { SubjectService } from "./subject.service";

/** Owns the abstract subject base, the subject type list, the shared seeding helper and the subject lookup. */
@Module({
  controllers: [],
  exports: [SubjectService],
  imports: [DatabaseSeedingModule],
  providers: [SubjectService],
})
export class SubjectModule {}
