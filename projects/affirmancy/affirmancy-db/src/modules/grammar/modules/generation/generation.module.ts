import { Module } from "@nestjs/common";

import { SubjectModule } from "../../../subject/subject.module";

import { GenerationService } from "./generation.service";

/** Owns the affirmations table and the service that stores passing texts. */
@Module({
  controllers: [],
  exports: [GenerationService],
  imports: [SubjectModule],
  providers: [GenerationService],
})
export class GenerationModule {}
