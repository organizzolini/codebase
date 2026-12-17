import { Module } from "@nestjs/common";

import { InflectionsService } from "./inflections.service";

/** Provides the mapping of inflection entities to their GraphQL types. */
@Module({
  controllers: [],
  exports: [InflectionsService],
  imports: [],
  providers: [InflectionsService],
})
export class InflectionsModule {}
