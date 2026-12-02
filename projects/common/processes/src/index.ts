// 📤 Exports
export { CommandLocatorModule } from "./modules/command-locator/command-locator.module";
export { CommandLocatorService } from "./modules/command-locator/command-locator.service";
export { ExecutionModule } from "./modules/execution/execution.module";
export { ExecutionService } from "./modules/execution/execution.service";
export type {
  Command,
  ExecutionFailure,
  ExecutionOptions,
  ExecutionOutput,
  ExecutionResult,
} from "./modules/execution/execution.types";
export {
  commandLine,
  describeError,
  requireSuccess,
  requireVariable,
} from "./modules/execution/execution.utilities";
export { ProcessSupervisorModule } from "./modules/process-supervisor/process-supervisor.module";
export { ProcessSupervisorService } from "./modules/process-supervisor/process-supervisor.service";
export { ProcessesModule } from "./processes.module";
