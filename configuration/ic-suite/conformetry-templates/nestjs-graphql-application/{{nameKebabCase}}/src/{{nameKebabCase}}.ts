import "reflect-metadata";

import { bootstrapApi } from "@codebase/interface/bootstrap";

import { environmentSchema } from "./{{nameKebabCase}}.constants";
import { {{namePascalCase}}Module } from "./{{nameKebabCase}}.module";

async function bootstrap(): Promise<void> {
  const environment = environmentSchema.parse(process.env);

  await bootstrapApi({
    applicationModule: {{namePascalCase}}Module,
    corsOrigins: environment.{{nameConstantCase}}_CORS_ORIGINS,
    lightshipPort: environment.{{nameConstantCase}}_LIGHTSHIP_PORT,
    port: environment.{{nameConstantCase}}_PORT,
  });
}

void bootstrap();
