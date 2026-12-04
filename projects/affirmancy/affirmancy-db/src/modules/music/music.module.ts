import { Module } from "@nestjs/common";

import { SubjectModule } from "../subject/subject.module";

import { MusicService } from "./music.service";

/** Owns the pitch, hexachord and Guidonian hand tables and the seeding that fills them. */
@Module({
  controllers: [],
  exports: [MusicService],
  imports: [SubjectModule],
  providers: [MusicService],
})
export class MusicModule {}
