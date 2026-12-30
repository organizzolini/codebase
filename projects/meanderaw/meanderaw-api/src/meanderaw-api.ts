import "reflect-metadata";

import { bootstrapApi } from "@codebase/interface/bootstrap";

import { environmentSchema } from "./meanderaw-api.constants";
import { MeanderawApiModule } from "./meanderaw-api.module";

/**
 * Bootstraps the NestJS GraphQL API application.
 */
async function bootstrap(): Promise<void> {
  const environment = environmentSchema.parse(process.env);

  await bootstrapApi({
    applicationModule: MeanderawApiModule,
    corsOrigins: environment.MEANDERAW_API_CORS_ORIGINS,
    lightshipPort: environment.MEANDERAW_API_LIGHTSHIP_PORT,
    port: environment.MEANDERAW_API_PORT,
  });
}

void bootstrap();
