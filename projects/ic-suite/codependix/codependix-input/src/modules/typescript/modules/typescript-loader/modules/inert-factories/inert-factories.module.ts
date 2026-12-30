import { Module } from "@nestjs/common";

import { InertFactoriesService } from "./inert-factories.service";

/** Provides factories that start nothing while a project is imported. */
@Module({
  controllers: [],
  exports: [InertFactoriesService],
  imports: [],
  providers: [InertFactoriesService],
})
export class InertFactoriesModule {}
