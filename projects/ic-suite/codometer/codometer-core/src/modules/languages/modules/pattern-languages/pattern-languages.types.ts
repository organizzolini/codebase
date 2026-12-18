// 🏷️ Types

import type { HclResult } from "./modules/hcl/hcl.types";
import type { ShellResult } from "./modules/shell/shell.types";
import type { SqlResult } from "./modules/sql/sql.types";
import type { TomlResult } from "./modules/toml/toml.types";

/** Arguments accepted when running the pattern-scanned language analyzers. */
export interface AnalyzePatternLanguagesArguments {
  discoveredFiles: PatternLanguageFiles;
  workingDirectory: string;
}

/** Categorized file lists for the pattern-scanned language analyzers. */
export interface PatternLanguageFiles {
  hclFiles: string[];
  shellFiles: string[];
  sqlFiles: string[];
  tomlFiles: string[];
}

/** Metrics reported by the pattern-scanned language analyzers. */
export interface PatternLanguageResults {
  hcl: HclResult;
  shell: ShellResult;
  sql: SqlResult;
  toml: TomlResult;
}
