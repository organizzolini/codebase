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
  stderrOf,
} from "./modules/execution/execution.utilities";
// 📤 Exports
export { LocatorModule } from "./modules/locator/locator.module";
export { LocatorService } from "./modules/locator/locator.service";
export { NxModule } from "./modules/nx/nx.module";
export { NxService } from "./modules/nx/nx.service";
export { SupervisorModule } from "./modules/supervisor/supervisor.module";
export { SupervisorService } from "./modules/supervisor/supervisor.service";
export { ProcessesModule } from "./processes.module";
