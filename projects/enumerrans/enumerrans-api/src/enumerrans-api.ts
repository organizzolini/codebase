import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { createLightship } from "lightship";

import { LoggerService } from "@codebase/observability";

import { environmentSchema } from "./enumerrans-api.constants";
import { EnumerransApiModule } from "./enumerrans-api.module";
import { CorsService } from "./modules/cors/cors.service";

import type { INestApplication, NestApplicationOptions } from "@nestjs/common";

/**
 * Bootstraps the NestJS GraphQL API application.
 */
async function bootstrap(): Promise<void> {
  const environment = environmentSchema.parse(process.env);
  const logger = new LoggerService();
  logger.setContext("NestApplication");

  const lightship = await createLightship({
    port: environment.ENUMERRANS_API_LIGHTSHIP_PORT,
  });

  const options: Readonly<NestApplicationOptions> = {
    bufferLogs: true,
    logger,
  };
  const application: INestApplication = await NestFactory.create(
    EnumerransApiModule,
    options,
  );

  application.enableCors(
    application
      .get(CorsService)
      .getOptions(environment.ENUMERRANS_API_CORS_ORIGINS),
  );

  lightship.registerShutdownHandler(async () => {
    await application.close();
  });

  await application.listen(environment.ENUMERRANS_API_PORT);
  lightship.signalReady();

  logger.log(
    `🌐 Serving GraphQL API on http://localhost:${environment.ENUMERRANS_API_PORT}/graphql`,
  );
}

void bootstrap();
