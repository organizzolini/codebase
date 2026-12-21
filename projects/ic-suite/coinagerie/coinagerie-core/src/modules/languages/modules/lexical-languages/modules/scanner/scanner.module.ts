import { Module } from "@nestjs/common";

import { ScannerService } from "./scanner.service";

/** Provides the lexical scanner shared by the lexical language tokenizers. */
@Module({
  controllers: [],
  exports: [ScannerService],
  imports: [],
  providers: [ScannerService],
})
export class ScannerModule {}
