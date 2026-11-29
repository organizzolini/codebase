import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { GraphqlSchemaModule } from "./modules/graphql-schema/graphql-schema.module";

/**
 * Bootstraps the interface command line, which an API's `schema` target runs
 * by path. Prints a failed command's message and sets a non-zero exit code.
 */
async function main(): Promise<void> {
  await CommandFactory.run(GraphqlSchemaModule, {
    logger: false,
    serviceErrorHandler: (error) => {
      process.stderr.write(`${error.message}\n`);
      process.exitCode = 1;
    },
  });
}

void main();
