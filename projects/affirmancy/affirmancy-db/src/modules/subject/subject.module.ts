import { Module } from "@nestjs/common";

import { SubjectService } from "./subject.service";

/** Owns the subject categories, the subject supertype and the shared seeding helper. */
@Module({
  controllers: [],
  exports: [SubjectService],
  imports: [],
  providers: [SubjectService],
})
export class SubjectModule {}
