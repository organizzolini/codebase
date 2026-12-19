import { Module } from "@nestjs/common";

import { LexicalLanguagesService } from "./lexical-languages.service";
import { CssModule } from "./modules/css/css.module";
import { HclModule } from "./modules/hcl/hcl.module";
import { JsonModule } from "./modules/json/json.module";
import { PythonModule } from "./modules/python/python.module";
import { ShellModule } from "./modules/shell/shell.module";
import { SqlModule } from "./modules/sql/sql.module";
import { TomlModule } from "./modules/toml/toml.module";

/**
 * Provides the lexical language tokenizers.
 */
@Module({
  controllers: [],
  exports: [LexicalLanguagesService],
  imports: [
    CssModule,
    HclModule,
    JsonModule,
    PythonModule,
    ShellModule,
    SqlModule,
    TomlModule,
  ],
  providers: [LexicalLanguagesService],
})
export class LexicalLanguagesModule {}
