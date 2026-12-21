import { Module } from "@nestjs/common";

import { SubjectModule } from "../../../../../../subject.module";

import { KabbalahWorldService } from "./kabbalah-world.service";

/** Owns the Kabbalah world table and the seeding that fills it. */
@Module({
  controllers: [],
  exports: [KabbalahWorldService],
  imports: [SubjectModule],
  providers: [KabbalahWorldService],
})
export class KabbalahWorldModule {}
