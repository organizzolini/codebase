import { Module } from "@nestjs/common";

import { HclSyntaxService } from "./hcl-syntax.service";

/** HCL syntax module: parses HCL source into a tree of blocks. */
@Module({
  controllers: [],
  exports: [HclSyntaxService],
  imports: [],
  providers: [HclSyntaxService],
})
export class HclSyntaxModule {}
