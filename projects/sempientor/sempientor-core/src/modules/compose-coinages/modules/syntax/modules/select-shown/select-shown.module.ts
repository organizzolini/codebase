import { Module } from "@nestjs/common";

import { SelectShownService } from "./select-shown.service";

/**
 * Registers the candidate selection service, which ranks composed candidates
 * against stored readings, selects varied shown candidates, and formats notes.
 */
@Module({
  controllers: [],
  exports: [SelectShownService],
  imports: [],
  providers: [SelectShownService],
})
export class SelectShownModule {}
