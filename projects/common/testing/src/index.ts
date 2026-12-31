// 📤 Exports

export type { CapturedOutput } from "./modules/capture/capture.types";
export {
  captureExitCode,
  captureOutput,
  captureStandardOutput,
  expectProcessExitOne,
  mockProcessExit,
  mockStandardInputTerminal,
  overrideEnvironment,
} from "./modules/capture/capture.utilities";
export { loadTypescriptInChildren } from "./modules/capture/loader.utilities";
export { FakeProcessRunner } from "./modules/fake-process-runner/fake-process-runner.service";
export type {
  FakeProcessResult,
  RecordedCall,
  ScriptedAnswer,
  ScriptedEffect,
} from "./modules/fake-process-runner/fake-process-runner.types";
export {
  failed,
  succeeded,
} from "./modules/fake-process-runner/fake-process-runner.utilities";
export type {
  FileSystemFunctions,
  FileSystemMock,
} from "./modules/file-system-mock/file-system-mock.types";
export { mockFileSystem } from "./modules/file-system-mock/file-system-mock.utilities";
export {
  DEFAULT_TEST_DATE,
  promptsMock,
} from "./modules/mocks/mocks.constants";
export type {
  ChildProcessMock,
  ExecFileExit,
  ExecFileMock,
  ExecFileParameters,
  ExecFileStart,
  PromptAnswers,
} from "./modules/mocks/mocks.types";
export {
  answerPrompts,
  mockChildProcess,
  mockDates,
  mockExecFile,
  mockPartially,
  processFailure,
  stubFetch,
} from "./modules/mocks/mocks.utilities";
export {
  createExecutorContext,
  createTaskGraph,
} from "./modules/mocks/modules/nx-execution/nx-execution.utilities";
export type { FileTreeOptions } from "./modules/temporary-directory/modules/file-tree/file-tree.types";
export {
  createFileTree,
  loadFixture,
  writeFileTree,
} from "./modules/temporary-directory/modules/file-tree/file-tree.utilities";
export type { ApplicationBundleExpectations } from "./modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.types";
export { describeApplicationBundle } from "./modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities";
export type {
  PluginManifest,
  PluginRegistration,
} from "./modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.types";
export {
  describePluginManifest,
  describePluginRegistration,
} from "./modules/temporary-directory/modules/file-tree/modules/plugin-manifest/plugin-manifest.utilities";
export { describeShippedSkills } from "./modules/temporary-directory/modules/file-tree/modules/shipped-skills/shipped-skills.utilities";
export { TEMPORARY_DIRECTORY_PREFIX } from "./modules/temporary-directory/temporary-directory.constants";
export {
  createTemporaryDirectory,
  useTemporaryDirectory,
  useWorkingDirectory,
} from "./modules/temporary-directory/temporary-directory.utilities";
