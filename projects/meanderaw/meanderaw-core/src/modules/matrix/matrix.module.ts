import { Module } from "@nestjs/common";

import { CodeModule } from "../code/code.module";

import { MatrixService } from "./matrix.service";

/** Provides and exports MatrixService. */
@Module({
  controllers: [],
  exports: [MatrixService],
  imports: [CodeModule],
  providers: [MatrixService],
})
export class MatrixModule {}
