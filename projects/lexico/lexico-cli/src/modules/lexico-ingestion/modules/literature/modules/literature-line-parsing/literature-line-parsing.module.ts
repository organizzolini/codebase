import { Module } from "@nestjs/common";

import { NumeralsModule } from "../../../../../numerals/numerals.module";

import { LiteratureLineParsingService } from "./literature-line-parsing.service";

/**
 * Parses the lines of literature texts.
 */
@Module({
  controllers: [],
  exports: [LiteratureLineParsingService],
  imports: [NumeralsModule],
  providers: [LiteratureLineParsingService],
})
export class LiteratureLineParsingModule {}
