import "reflect-metadata";

import { bootstrapApi } from "@codebase/interface/bootstrap";

import { environmentSchema } from "./enumerrans-api.constants";
import { EnumerransApiModule } from "./enumerrans-api.module";

/**
 * Bootstraps the NestJS GraphQL API application.
 */
async function bootstrap(): Promise<void> {
  const environment = environmentSchema.parse(process.env);

  await bootstrapApi({
    applicationModule: EnumerransApiModule,
    corsOrigins: environment.ENUMERRANS_API_CORS_ORIGINS,
    lightshipPort: environment.ENUMERRANS_API_LIGHTSHIP_PORT,
    port: environment.ENUMERRANS_API_PORT,
  });
}

void bootstrap();
