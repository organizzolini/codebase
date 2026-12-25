// 📤 Exports

export type { CapturedOutput } from "./modules/capture/capture.types";
export {
  captureExitCode,
  captureOutput,
  expectProcessExitOne,
  mockProcessExit,
} from "./modules/capture/capture.utilities";
export { overrideEnvironment } from "./modules/capture/environment.utilities";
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
export { DEFAULT_TEST_DATE } from "./modules/mocks/clock.constants";
export { mockDates } from "./modules/mocks/clock.utilities";
export { promptsMock } from "./modules/mocks/mocks.constants";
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
  mockExecFile,
  mockPartially,
  processFailure,
  stubFetch,
} from "./modules/mocks/mocks.utilities";
export type { FileTreeOptions } from "./modules/temporary-directory/modules/file-tree/file-tree.types";
export {
  createFileTree,
  writeFileTree,
} from "./modules/temporary-directory/modules/file-tree/file-tree.utilities";
export type { ApplicationBundleExpectations } from "./modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.types";
export { describeApplicationBundle } from "./modules/temporary-directory/modules/file-tree/modules/application-bundle/application-bundle.utilities";
export { loadFixture } from "./modules/temporary-directory/modules/file-tree/modules/fixtures/fixtures.utilities";
export { useWorkingDirectory } from "./modules/temporary-directory/modules/working-directory/working-directory.utilities";
export { TEMPORARY_DIRECTORY_PREFIX } from "./modules/temporary-directory/temporary-directory.constants";
export {
  createTemporaryDirectory,
  useTemporaryDirectory,
} from "./modules/temporary-directory/temporary-directory.utilities";
