import { Module } from "@nestjs/common";

import { HclModule } from "./modules/hcl/hcl.module";
import { ShellModule } from "./modules/shell/shell.module";
import { SqlModule } from "./modules/sql/sql.module";
import { TomlModule } from "./modules/toml/toml.module";
import { PatternLanguagesService } from "./pattern-languages.service";

/**
 * Gathers the pattern-scanned language analyzers behind one service.
 */
@Module({
  controllers: [],
  exports: [
    HclModule,
    PatternLanguagesService,
    ShellModule,
    SqlModule,
    TomlModule,
  ],
  imports: [HclModule, ShellModule, SqlModule, TomlModule],
  providers: [PatternLanguagesService],
})
export class PatternLanguagesModule {}
