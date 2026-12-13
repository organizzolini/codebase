// 📤 Exports

export { DiscoveryModule } from "./modules/discovery/discovery.module";
export { DiscoveryService } from "./modules/discovery/discovery.service";
export type {
  DiscoverFilesArguments,
  DiscoveryResult,
  WalkDirectoryArguments,
  WalkSubdirectoryArguments,
} from "./modules/discovery/discovery.types";
export { MeasureModule } from "./modules/measure/measure.module";
export { MeasureService } from "./modules/measure/measure.service";
export type {
  InputMeasurement,
  MeasureArguments,
  MeasurementResult,
} from "./modules/measure/measure.types";
export { CustomizationModule } from "./modules/measure/modules/customization/customization.module";
export { CustomizationService } from "./modules/measure/modules/customization/customization.service";
export type { CustomizationInput } from "./modules/measure/modules/customization/customization.types";
export { TreeModule } from "./modules/measure/modules/customization/modules/tree/tree.module";
export { TreeService } from "./modules/measure/modules/customization/modules/tree/tree.service";
export type {
  MeasureTreeArguments,
  TreeBreach,
} from "./modules/measure/modules/customization/modules/tree/tree.types";
export { InputOutsideRepositoryError } from "./modules/measure/modules/inputs/inputs.constants";
export { InputsModule } from "./modules/measure/modules/inputs/inputs.module";
export { InputsService } from "./modules/measure/modules/inputs/inputs.service";
export type {
  InputEntryKind,
  MatchInputFilesArguments,
  WalkInputArguments,
} from "./modules/measure/modules/inputs/inputs.types";
export {
  EmptyTargetError,
  UnboundMetricError,
} from "./modules/measure/modules/limits/limits.constants";
export { LimitsModule } from "./modules/measure/modules/limits/limits.module";
export { LimitsService } from "./modules/measure/modules/limits/limits.service";
export type {
  EvaluatedLimit,
  TargetMetricIndex,
} from "./modules/measure/modules/limits/limits.types";
export { MetricIndexService } from "./modules/measure/modules/limits/metric-index.service";
export { UnreadableTargetFileError } from "./modules/measure/modules/size/size.constants";
export { SizeModule } from "./modules/measure/modules/size/size.module";
export { SizeService } from "./modules/measure/modules/size/size.service";
export type {
  AnalyzeSizeArguments,
  SizeResult,
} from "./modules/measure/modules/size/size.types";
