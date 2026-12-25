// Run as `node <this script> <request file> <output file>`, once for each side.
import "reflect-metadata";
import { NestFactory } from "@nestjs/core";

import { LoggerService } from "@codebase/observability";

import { SIDE_CONTEXT_OPTIONS } from "./modules/callidescope/modules/comparison/modules/side-measurement/side-measurement.constants";
import { SideMeasurementModule } from "./modules/callidescope/modules/comparison/modules/side-measurement/side-measurement.module";
import { SideMeasurementService } from "./modules/callidescope/modules/comparison/modules/side-measurement/side-measurement.service";

// Top-level `await`, not a `main`, which would be one call deeper than the limit allows.
// Logs go to standard error, which the starting process passes on.
LoggerService.logToStandardError();
const context = await NestFactory.createApplicationContext(
  SideMeasurementModule,
  SIDE_CONTEXT_OPTIONS,
);

try {
  await context.get(SideMeasurementService).measure(process.argv.slice(2));
} finally {
  await context.close();
}
