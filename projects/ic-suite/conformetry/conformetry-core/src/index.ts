// 📤 Exports
export { GenerationModule } from "./modules/generation/generation.module";
export { GenerationService } from "./modules/generation/generation.service";
export type { FormatterAdapter } from "./modules/generation/generation.types";
export { ParentModule } from "./modules/generation/modules/parent/parent.module";
export { ParentService } from "./modules/generation/modules/parent/parent.service";
export type { FolderReader } from "./modules/generation/modules/parent/parent.types";
export { InstanceDiscoveryModule } from "./modules/instance-discovery/instance-discovery.module";
export { InstanceDiscoveryService } from "./modules/instance-discovery/instance-discovery.service";
export type {
  FindGroupInstancesArguments,
  FindInstancesArguments,
  Instance,
  InstanceFile,
  MatchedInstance,
  PreparedInstanceDocuments,
  PrepareDocumentsArguments,
  ResolvedInstances,
  ResolveInventoryArguments,
  TemplateMatch,
  UnmatchedInstance,
  UnmatchedReason,
} from "./modules/instance-discovery/instance-discovery.types";
export { GLOB_SEGMENT_PATTERN } from "./modules/instance-discovery/modules/instance-discovery-directories/instance-discovery-directories.constants";
export { InstanceDiscoveryDirectoriesService } from "./modules/instance-discovery/modules/instance-discovery-directories/instance-discovery-directories.service";
export { InstanceGroupModule } from "./modules/instance-discovery/modules/instance-group/instance-group.module";
export { InstanceGroupService } from "./modules/instance-discovery/modules/instance-group/instance-group.service";
export { LanguagesModule } from "./modules/languages/languages.module";
export { LanguagesService } from "./modules/languages/languages.service";
export type {
  ConformetryLanguageValidator,
  DocumentValidationResult,
  JsonValue,
  LanguageValidatorDescriptor,
  PythonInterpreter,
  ResolveValidatorsArguments,
} from "./modules/languages/languages.types";
export { DifferencesModule } from "./modules/languages/modules/differences/differences.module";
export { DifferencesService } from "./modules/languages/modules/differences/differences.service";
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
export { EMPTY_TEMPLATE_SCORE } from "./modules/languages/modules/scoring/scoring.constants";
export { ScoringModule } from "./modules/languages/modules/scoring/scoring.module";
export { ScoringService } from "./modules/languages/modules/scoring/scoring.service";
export type {
  CalculateScoreArguments,
  WeightedFinding,
} from "./modules/languages/modules/scoring/scoring.types";
export { TextModule } from "./modules/languages/modules/text/text.module";
export { TextService } from "./modules/languages/modules/text/text.service";
export { TypescriptCommentsService } from "./modules/languages/modules/typescript/modules/typescript-comments/typescript-comments.service";
export { TypescriptNodesService } from "./modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service";
export { TypescriptTreeService } from "./modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service";
export { TypescriptModule } from "./modules/languages/modules/typescript/typescript.module";
export { TypescriptService } from "./modules/languages/modules/typescript/typescript.service";
export { MissingSubstitutionError } from "./modules/rendering/rendering.constants";
export { RenderingModule } from "./modules/rendering/rendering.module";
export { RenderingService } from "./modules/rendering/rendering.service";
export type { Substitutions } from "./modules/rendering/rendering.types";
export { RunModule } from "./modules/run/run.module";
export { RunService } from "./modules/run/run.service";
export type {
  EmptySelection,
  GeneratedRun,
  GenerateInstanceArguments,
  GenerateOutcome,
  GenerateRunArguments,
  ListInstancesArguments,
  ListTemplatesArguments,
  RejectedRun,
  RunRejection,
  ValidatedRun,
  ValidateInstancesArguments,
  ValidateOutcome,
  ValidateRunArguments,
} from "./modules/run/run.types";
export { TemplateDiscoveryModule } from "./modules/template-discovery/template-discovery.module";
export { TemplateDiscoveryService } from "./modules/template-discovery/template-discovery.service";
export type {
  PreparedValidationDocument,
  TemplateDefinition,
} from "./modules/template-discovery/template-discovery.types";
export { FilesModule } from "./modules/validation/modules/files/files.module";
export { FilesService } from "./modules/validation/modules/files/files.service";
export type {
  CheckInstanceFilesArguments,
  FilesCheckResult,
} from "./modules/validation/modules/files/files.types";
export { RunnerModule } from "./modules/validation/modules/runner/runner.module";
export { RunnerService } from "./modules/validation/modules/runner/runner.service";
export type {
  LanguageValidatorResult,
  RunLanguageValidatorArguments,
} from "./modules/validation/modules/runner/runner.types";
export { ValidationDeduplicationService } from "./modules/validation/modules/validation-deduplication/validation-deduplication.service";
export { ValidationFindingsService } from "./modules/validation/modules/validation-findings/validation-findings.service";
export { ValidationScoringService } from "./modules/validation/modules/validation-scoring/validation-scoring.service";
export type {
  ScoreInstanceArguments,
  ScoreInstancesArguments,
} from "./modules/validation/modules/validation-scoring/validation-scoring.types";
export { ValidationModule } from "./modules/validation/validation.module";
export { ValidationService } from "./modules/validation/validation.service";
export type {
  InstanceFileResults,
  RunValidationArguments,
  RunValidationResult,
} from "./modules/validation/validation.types";
export type {
  DirectoryEntry,
  FileSystemAdapter,
  GeneratorDefinition,
} from "@conformetry/interface";
