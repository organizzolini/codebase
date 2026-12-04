import { Module } from "@nestjs/common";

import { SubjectService } from "./subject.service";

/** Owns the abstract subject base, the subject type list and the shared seeding helper. */
@Module({
  controllers: [],
  exports: [SubjectService],
  imports: [],
  providers: [SubjectService],
})
export class SubjectModule {}
