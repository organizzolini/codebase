import { Module } from "@nestjs/common";

import { HclCommentsService } from "./hcl-comments.service";

/** HCL comments module: reads the HCL comments of a file. */
@Module({
  controllers: [],
  exports: [HclCommentsService],
  imports: [],
  providers: [HclCommentsService],
})
export class HclCommentsModule {}
