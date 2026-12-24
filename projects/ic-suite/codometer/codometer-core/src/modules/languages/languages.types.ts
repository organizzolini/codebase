// 🏷️ Types

import type {
  CommentCounter,
  CommentMeasurement,
} from "../comments/comments.types";
import type { CssResult } from "./modules/css/css.types";
import type { JsonResult } from "./modules/json/json.types";
import type { JupyterResult } from "./modules/jupyter/jupyter.types";
import type { MarkdownResult } from "./modules/markdown/markdown.types";
import type { HclResult } from "./modules/pattern-languages/modules/hcl/hcl.types";
import type { ShellResult } from "./modules/pattern-languages/modules/shell/shell.types";
import type { SqlResult } from "./modules/pattern-languages/modules/sql/sql.types";
import type { TomlResult } from "./modules/pattern-languages/modules/toml/toml.types";
import type { PythonResult } from "./modules/python/python.types";
import type {
  TypescriptResult,
  TypescriptSymbolCounter,
} from "./modules/typescript/typescript.types";
import type { YamlResult } from "./modules/yaml/yaml.types";
import type { ResolvedCodometerConfiguration } from "@codometer/input";

/** Arguments accepted when running every language analyzer. */
export interface AnalyzeLanguagesArguments {
  /** The folder the Python command runs in, when it is not the measured one. */
  commandDirectory?: string | undefined;
  /**
   * One `comment` budget per declared statistic, in one list.
   *
   * Each measurer takes the whole list and selects its own counters.
   */
  commentCounters: CommentCounter[];
  configuration: ResolvedCodometerConfiguration;
  discoveredFiles: DiscoveredLanguageFiles;
  /** Configured counters over declarations, tallied during the TypeScript walk. */
  symbolCounters: TypescriptSymbolCounter[];
  workingDirectory: string;
}

/** The categorized file lists every language analyzer reads from. */
export interface DiscoveredLanguageFiles {
  cssFiles: string[];
  hclFiles: string[];
  jsonFiles: string[];
  markdownFiles: string[];
  notebookFiles: string[];
  pyFiles: string[];
  shellFiles: string[];
  sourceFiles: string[];
  sqlFiles: string[];
  tomlFiles: string[];
  yamlFiles: string[];
}

/** What every language analyzer reported, keyed by language. */
export interface LanguageResults {
  /** One measurement list per configured comment counter, keyed by its label. */
  commentCounts: Record<string, CommentMeasurement[]>;
  css: CssResult;
  hcl: HclResult;
  json: JsonResult;
  jupyter: JupyterResult;
  markdown: MarkdownResult;
  python: PythonResult;
  shell: ShellResult;
  sql: SqlResult;
  toml: TomlResult;
  typescript: TypescriptResult;
  yaml: YamlResult;
}
