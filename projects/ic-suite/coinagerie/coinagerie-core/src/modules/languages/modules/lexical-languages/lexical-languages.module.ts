import { Module } from "@nestjs/common";

import { LexicalLanguagesService } from "./lexical-languages.service";
import { ScannerModule } from "./modules/scanner/scanner.module";

/**
 * Provides the lexical language tokenizers.
 */
@Module({
  controllers: [],
  exports: [LexicalLanguagesService],
  imports: [ScannerModule],
  providers: [LexicalLanguagesService],
})
export class LexicalLanguagesModule {}
