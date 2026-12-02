// 📤 Exports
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
