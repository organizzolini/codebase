import { Module } from "@nestjs/common";

import { FormsService } from "./forms.service";

/** Provides the mapping of form entities to their GraphQL types. */
@Module({
  controllers: [],
  exports: [FormsService],
  imports: [],
  providers: [FormsService],
})
export class FormsModule {}
