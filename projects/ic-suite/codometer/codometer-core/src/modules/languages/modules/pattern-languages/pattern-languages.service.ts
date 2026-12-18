import { Injectable } from "@nestjs/common";

import { HclService } from "./modules/hcl/hcl.service";
import { ShellService } from "./modules/shell/shell.service";
import { SqlService } from "./modules/sql/sql.service";
import { TomlService } from "./modules/toml/toml.service";

import type {
  AnalyzePatternLanguagesArguments,
  PatternLanguageResults,
} from "./pattern-languages.types";

/**
 * Runs the pattern-scanned language analyzers over their discovered files.
 */
@Injectable()
export class PatternLanguagesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly hclService: HclService,
    private readonly shellService: ShellService,
    private readonly sqlService: SqlService,
    private readonly tomlService: TomlService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Analyze the HCL, shell, SQL, and TOML files in the discovered set. */
  analyze(args: AnalyzePatternLanguagesArguments): PatternLanguageResults {
    const { discoveredFiles, workingDirectory } = args;

    return {
      hcl: this.hclService.analyze({
        hclFiles: discoveredFiles.hclFiles,
        workingDirectory,
      }),
      shell: this.shellService.analyze({
        shellFiles: discoveredFiles.shellFiles,
        workingDirectory,
      }),
      sql: this.sqlService.analyze({
        sqlFiles: discoveredFiles.sqlFiles,
        workingDirectory,
      }),
      toml: this.tomlService.analyze({
        tomlFiles: discoveredFiles.tomlFiles,
        workingDirectory,
      }),
    };
  }
}
