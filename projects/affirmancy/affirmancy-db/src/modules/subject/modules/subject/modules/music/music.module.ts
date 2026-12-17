import { Module } from "@nestjs/common";

import { SubjectModule } from "../../../../subject.module";

import { PitchModule } from "./modules/pitch/pitch.module";
import { MusicService } from "./music.service";

/** Owns the pitch, hexachord and Guidonian hand tables and the seeding that fills them. */
@Module({
  controllers: [],
  exports: [MusicService],
  imports: [PitchModule, SubjectModule],
  providers: [MusicService],
})
export class MusicModule {}
