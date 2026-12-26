import { Module } from "@nestjs/common";

import { OpenGreekAndLatinService } from "./open-greek-and-latin.service";

/**
 * Reads the Open Greek and Latin texts committed with the CLI.
 */
@Module({
  controllers: [],
  exports: [OpenGreekAndLatinService],
  imports: [],
  providers: [OpenGreekAndLatinService],
})
export class OpenGreekAndLatinModule {}
