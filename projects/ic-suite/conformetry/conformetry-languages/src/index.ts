// 📤 Exports
export { DifferencesModule } from "./modules/differences/differences.module";
export { DifferencesService } from "./modules/differences/differences.service";
export { FilesModule } from "./modules/files/files.module";
export { FilesService } from "./modules/files/files.service";
export type {
  CheckInstanceFilesArguments,
  FilesCheckResult,
} from "./modules/files/files.types";
export { LanguagesModule } from "./modules/languages/languages.module";
export { LanguagesService } from "./modules/languages/languages.service";
export type {
  JsonValue,
  ResolveValidatorsArguments,
} from "./modules/languages/languages.types";
export { JsonModule } from "./modules/languages/modules/json/json.module";
export { JsonService } from "./modules/languages/modules/json/json.service";
export { JsonComparisonService } from "./modules/languages/modules/json/modules/json-comparison/json-comparison.service";
export type { JsonComparison } from "./modules/languages/modules/json/modules/json-comparison/json-comparison.types";
export { JupyterModule } from "./modules/languages/modules/jupyter/jupyter.module";
export { JupyterService } from "./modules/languages/modules/jupyter/jupyter.service";
export { JupyterNotebookService } from "./modules/languages/modules/jupyter/modules/jupyter-notebook/jupyter-notebook.service";
export { MarkdownModule } from "./modules/languages/modules/markdown/markdown.module";
export { MarkdownService } from "./modules/languages/modules/markdown/markdown.service";
export { MarkdownNodesService } from "./modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service";
export { MarkdownTreeService } from "./modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service";
export { PythonBridgeService } from "./modules/languages/modules/python/modules/python-bridge/python-bridge.service";
export { PythonModule } from "./modules/languages/modules/python/python.module";
export { PythonService } from "./modules/languages/modules/python/python.service";
export { TextModule } from "./modules/languages/modules/text/text.module";
export { TextService } from "./modules/languages/modules/text/text.service";
export { TypescriptCommentsService } from "./modules/languages/modules/typescript/modules/typescript-comments/typescript-comments.service";
export { TypescriptNodesService } from "./modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service";
export { TypescriptTreeService } from "./modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service";
export { TypescriptModule } from "./modules/languages/modules/typescript/typescript.module";
export { TypescriptService } from "./modules/languages/modules/typescript/typescript.service";
export {
  DEFAULT_ERROR_WEIGHT,
  EMPTY_TEMPLATE_SCORE,
  PERFECT_SCORE,
} from "./modules/scoring/scoring.constants";
export { ScoringModule } from "./modules/scoring/scoring.module";
export { ScoringService } from "./modules/scoring/scoring.service";
export type {
  CalculateScoreArguments,
  WeightedFinding,
} from "./modules/scoring/scoring.types";
