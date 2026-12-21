import { Module } from "@nestjs/common";

import { IssueFieldsService } from "./issue-fields.service";

/** Provides the project field lookups for issues. */
@Module({
  controllers: [],
  exports: [IssueFieldsService],
  imports: [],
  providers: [IssueFieldsService],
})
export class IssueFieldsModule {}
