import "reflect-metadata";

import { bootstrapApi } from "@codebase/interface/bootstrap";

import { environmentSchema } from "./lexico-api.constants";
import { LexicoApiModule } from "./lexico-api.module";

/**
 * Boots the GraphQL API with its CORS options and health probes.
 */
async function bootstrap(): Promise<void> {
  const environment = environmentSchema.parse(process.env);

  await bootstrapApi({
    applicationModule: LexicoApiModule,
    // Browsers keep a preflight for ten minutes, not asking before every read.
    corsOptions: { maxAge: 600 },
    corsOrigins: environment.LEXICO_API_CORS_ORIGINS,
    lightshipPort: environment.LEXICO_API_LIGHTSHIP_PORT,
    port: environment.LEXICO_API_PORT,
  });
}

void bootstrap();
