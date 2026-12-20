import { Module } from "@nestjs/common";

import { LanguagesService } from "./languages.service";
import { LexicalLanguagesModule } from "./modules/lexical-languages/lexical-languages.module";
import { TypescriptModule } from "./modules/typescript/typescript.module";
import { YamlModule } from "./modules/yaml/yaml.module";

/**
 * Provides the tokenizer registry, wired to every language this package
 * reads.
 */
@Module({
  controllers: [],
  exports: [LanguagesService],
  imports: [LexicalLanguagesModule, TypescriptModule, YamlModule],
  providers: [LanguagesService],
})
export class LanguagesModule {}
