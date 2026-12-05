import { Module } from "@nestjs/common";

import { TreeAttachmentService } from "./tree-attachment.service";

/** Owns immutable attachment of passed children to render template slots. */
@Module({
  controllers: [],
  exports: [TreeAttachmentService],
  imports: [],
  providers: [TreeAttachmentService],
})
export class TreeAttachmentModule {}
