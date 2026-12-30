// 📤 Exports

export { ComparisonReportModule } from "./modules/comparison-report/comparison-report.module";

export { ComparisonReportService } from "./modules/comparison-report/comparison-report.service";
export type { RenderComparisonArguments } from "./modules/comparison-report/comparison-report.types";

export { DeliveryModule } from "./modules/delivery/delivery.module";

export { DeliveryService } from "./modules/delivery/delivery.service";
export type {
  DeliverArguments,
  DeliveryResult,
  GlossaryFormatHandler,
  WriteGlossaryArguments,
} from "./modules/delivery/delivery.types";

export { JsonModule } from "./modules/json/json.module";

export { JsonService } from "./modules/json/json.service";
export { MarkdownModule } from "./modules/markdown/markdown.module";

export { MarkdownService } from "./modules/markdown/markdown.service";

export type { RenderMarkdownArguments } from "./modules/markdown/markdown.types";

export { ReconciliationModule } from "./modules/reconciliation/reconciliation.module";

export { ReconciliationService } from "./modules/reconciliation/reconciliation.service";
export type { Disagreement } from "./modules/reconciliation/reconciliation.types";
