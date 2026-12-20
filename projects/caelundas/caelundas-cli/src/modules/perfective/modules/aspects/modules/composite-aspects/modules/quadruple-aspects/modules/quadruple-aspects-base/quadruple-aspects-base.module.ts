import { Module } from "@nestjs/common";

import { AspectsUtilitiesModule } from "../../../../../aspects-utilities/aspects-utilities.module";

import { QuadrupleAspectsBaseService } from "./quadruple-aspects-base.service";

/**
 * NestJS module providing QuadrupleAspectsBaseService. Exports {@link QuadrupleAspectsBaseService}.
 */
@Module({
  controllers: [],
  exports: [QuadrupleAspectsBaseService],
  imports: [AspectsUtilitiesModule],
  providers: [QuadrupleAspectsBaseService],
})
export class QuadrupleAspectsBaseModule {}
