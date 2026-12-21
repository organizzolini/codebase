import { Module } from "@nestjs/common";

import { SubjectModule } from "../../../../subject.module";

import { ChristianityService } from "./christianity.service";

/** Owns the sin, virtue and angelic choir tables and the seeding that fills them. */
@Module({
  controllers: [],
  exports: [ChristianityService],
  imports: [SubjectModule],
  providers: [ChristianityService],
})
export class ChristianityModule {}
