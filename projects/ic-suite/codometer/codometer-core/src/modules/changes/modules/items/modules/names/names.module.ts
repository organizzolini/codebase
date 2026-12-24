import { Module } from "@nestjs/common";

import { SyntaxModule } from "../../../../../syntax/syntax.module";

import { NamesService } from "./names.service";

/**
 * Names module: says what readers call an item.
 */
@Module({
  controllers: [],
  exports: [NamesService],
  imports: [SyntaxModule],
  providers: [NamesService],
})
export class NamesModule {}
