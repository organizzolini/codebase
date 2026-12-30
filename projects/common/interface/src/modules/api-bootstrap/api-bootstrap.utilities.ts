import { NestFactory } from "@nestjs/core";
import { createLightship } from "lightship";

import { LoggerService } from "@codebase/observability";

import { ApiBootstrapService } from "./api-bootstrap.service";

import type { ApiBootstrapOptions } from "./api-bootstrap.types";
import type { INestApplication, NestApplicationOptions } from "@nestjs/common";
import type { Server } from "node:http";

// 🌎 Public Functions

/**
 * Serves a GraphQL API with its CORS options and health probes, which report
 * ready once it listens and close it on shutdown.
 */
export async function bootstrapApi(
  options: ApiBootstrapOptions,
): Promise<void> {
  const logger = new LoggerService();
  logger.setContext("NestApplication");

  const lightship = await createLightship({ port: options.lightshipPort });
  const applicationOptions: Readonly<NestApplicationOptions> = {
    bufferLogs: true,
    logger,
  };
  const application = await NestFactory.create<INestApplication<Server>>(
    options.applicationModule,
    applicationOptions,
  );

  application.enableCors(
    application
      .get(ApiBootstrapService)
      .getCorsOptions(options.corsOrigins, options.corsOptions),
  );

  lightship.registerShutdownHandler(async () => {
    await application.close();
  });

  await application.listen(options.port);
  lightship.signalReady();

  logger.log(
    `🌐 Serving GraphQL API on http://localhost:${options.port}/graphql`,
  );
}

// 🔏 Private Functions
