import { Module } from "@nestjs/common";

import { SubjectModule } from "../../../../subject.module";

import { AstrologyService } from "./astrology.service";

/** Owns the astrology, modality, polarity and weekday tables and the seeding that fills them. */
@Module({
  controllers: [],
  exports: [AstrologyService],
  imports: [SubjectModule],
  providers: [AstrologyService],
})
export class AstrologyModule {}
