import { Module } from "@nestjs/common";

import { LanguagesService } from "./languages.service";
import { CssModule } from "./modules/css/css.module";
import { HclModule } from "./modules/hcl/hcl.module";
import { JsonModule } from "./modules/json/json.module";
import { PythonModule } from "./modules/python/python.module";
import { ShellModule } from "./modules/shell/shell.module";
import { SqlModule } from "./modules/sql/sql.module";
import { TomlModule } from "./modules/toml/toml.module";
import { TypescriptModule } from "./modules/typescript/typescript.module";
import { YamlModule } from "./modules/yaml/yaml.module";

/**
 * Provides the tokenizer registry, wired to every language this package
 * reads.
 */
@Module({
  controllers: [],
  exports: [LanguagesService],
  imports: [
    CssModule,
    HclModule,
    JsonModule,
    PythonModule,
    ShellModule,
    SqlModule,
    TomlModule,
    TypescriptModule,
    YamlModule,
  ],
  providers: [LanguagesService],
})
export class LanguagesModule {}
