import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { FixtureDatabaseModule } from "../../fixtures/fixture-persistence.module";
import { Widget } from "../../fixtures/widget.entities";

import { SampleWidgetsService } from "./sample-widgets.service";

/** A feature module that imports the project's own database module. */
@Module({
  exports: [SampleWidgetsService],
  imports: [FixtureDatabaseModule, TypeOrmModule.forFeature([Widget])],
  providers: [SampleWidgetsService],
})
export class SampleWidgetsModule {}
