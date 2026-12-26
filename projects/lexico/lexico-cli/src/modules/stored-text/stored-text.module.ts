import { Module } from "@nestjs/common";

import { StoredTextService } from "./stored-text.service";

/**
 * Prepares scraped text for the database.
 */
@Module({
  controllers: [],
  exports: [StoredTextService],
  imports: [],
  providers: [StoredTextService],
})
export class StoredTextModule {}
