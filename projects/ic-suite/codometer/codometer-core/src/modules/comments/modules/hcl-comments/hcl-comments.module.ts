import { Module } from "@nestjs/common";

import { BlockCommentsModule } from "../block-comments/block-comments.module";

import { HclCommentsService } from "./hcl-comments.service";

/** HCL comments module: reads the HCL comments of a file. */
@Module({
  controllers: [],
  exports: [HclCommentsService],
  imports: [BlockCommentsModule],
  providers: [HclCommentsService],
})
export class HclCommentsModule {}
