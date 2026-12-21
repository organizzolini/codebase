import { Module } from "@nestjs/common";

import { SubjectModule } from "../../../../subject.module";

import { BodyService } from "./body.service";

/** Owns the body region table and the seeding that fills it. */
@Module({
  controllers: [],
  exports: [BodyService],
  imports: [SubjectModule],
  providers: [BodyService],
})
export class BodyModule {}
