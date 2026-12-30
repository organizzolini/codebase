import "reflect-metadata";

import { bootstrapApi } from "@codebase/interface/bootstrap";

import { environmentSchema } from "./caelundas-api.constants";
import { CaelundasApiModule } from "./caelundas-api.module";

/**
 * Bootstraps the NestJS GraphQL API application.
 */
async function bootstrap(): Promise<void> {
  const environment = environmentSchema.parse(process.env);

  await bootstrapApi({
    applicationModule: CaelundasApiModule,
    corsOrigins: environment.CAELUNDAS_API_CORS_ORIGINS,
    lightshipPort: environment.CAELUNDAS_API_LIGHTSHIP_PORT,
    port: environment.CAELUNDAS_API_PORT,
  });
}

void bootstrap();
