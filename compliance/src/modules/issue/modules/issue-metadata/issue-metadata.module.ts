import { Module } from "@nestjs/common";

import { IssueFieldsModule } from "../issue-fields/issue-fields.module";

import { IssueMetadataTypeService } from "./issue-metadata-type.service";
import { IssueMetadataService } from "./issue-metadata.service";

/** Provides issue metadata and issue type checks. */
@Module({
  controllers: [],
  exports: [IssueMetadataService, IssueMetadataTypeService],
  imports: [IssueFieldsModule],
  providers: [IssueMetadataService, IssueMetadataTypeService],
})
export class IssueMetadataModule {}
