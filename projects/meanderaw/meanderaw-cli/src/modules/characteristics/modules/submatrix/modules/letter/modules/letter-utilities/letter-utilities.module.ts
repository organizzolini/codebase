import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../../../submatrix-utilities.module";

import { LetterUtilitiesService } from "./letter-utilities.service";

/**
 * NestJS module providing LetterUtilitiesService. Exports {@link LetterUtilitiesService}.
 */
@Module({
  controllers: [],
  exports: [LetterUtilitiesService],
  imports: [SubmatrixUtilitiesModule],
  providers: [LetterUtilitiesService],
})
export class LetterUtilitiesModule {}
