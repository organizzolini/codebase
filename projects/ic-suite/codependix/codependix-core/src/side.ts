// Run as `node <this script> <request file> <output file>`, once for each side.
import "reflect-metadata";
import { readFileSync, realpathSync } from "node:fs";

import { NestFactory } from "@nestjs/core";

import { LoggerService } from "@codebase/observability";

import {
  isolateNxEnvironment,
  SIDE_CONTEXT_OPTIONS,
  sideArgumentsSchema,
  sideRequestSchema,
} from "./modules/run/modules/comparison/modules/side-measurement/side-measurement.constants";

// Top-level `await`, not a `main`, which would be one call deeper than the limit allows.
// Logs go to standard error, which the starting process passes on.
LoggerService.logToStandardError();
const args = process.argv.slice(2);
const [requestPath] = sideArgumentsSchema.parse(args);
const { workspaceRoot } = sideRequestSchema.parse(
  JSON.parse(readFileSync(requestPath, "utf8")),
);

// `@nx/devkit` fixes its workspace root when first loaded, so what reaches it loads after this.
isolateNxEnvironment(process.env, realpathSync(workspaceRoot));
const [{ SideMeasurementModule }, { SideMeasurementService }] =
  await Promise.all([
    import("./modules/run/modules/comparison/modules/side-measurement/side-measurement.module"),
    import("./modules/run/modules/comparison/modules/side-measurement/side-measurement.service"),
  ]);
const context = await NestFactory.createApplicationContext(
  SideMeasurementModule,
  SIDE_CONTEXT_OPTIONS,
);

try {
  await context.get(SideMeasurementService).measure(args);
} finally {
  await context.close();
}
