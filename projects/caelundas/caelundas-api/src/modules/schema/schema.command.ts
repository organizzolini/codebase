import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { CaelundasApiModule } from "../../caelundas-api.module";

import { SchemaService } from "./schema.service";

import type { SchemaOptions } from "./schema.types";

/**
 * CLI command that prints the API's GraphQL schema, writes it to a file, or
 * checks that a file already holds it, for the project's `schema` target.
 *
 * Exits 0 when it printed, wrote, or found the file current, and 1 when the
 * file is stale.
 */
@Command({
  description: "Print the API's GraphQL schema, or write or check a file of it",
  name: "schema",
})
@Injectable()
export class SchemaCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly schemaService: SchemaService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(SchemaCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--check`, which compares the output file instead of writing it. */
  @Option({
    description:
      "Fail when the output file is not the schema, and write nothing",
    flags: "-c, --check",
  })
  public parseCheck(): boolean {
    return true;
  }

  /** Parses `--output`, the file the schema is written to. */
  @Option({
    description:
      "File to write the schema to, or to compare with under --check",
    flags: "-o, --output <file>",
  })
  public parseOutput(value: string): string {
    return value;
  }

  /** Prints, writes, or checks the schema, and exits with the outcome. */
  public async run(
    _passedParameters: string[],
    options: SchemaOptions = {},
  ): Promise<void> {
    const schema = await this.schemaService.print(CaelundasApiModule);

    if (options.output === undefined) {
      process.stdout.write(schema);
    } else if (options.check === true) {
      if (!(await this.schemaService.isCurrent(options.output, schema))) {
        process.stderr.write(
          `${options.output} is stale: run the schema target with --configuration=write and commit it.\n`,
        );
        process.exitCode = 1;
      }
    } else {
      await this.schemaService.write(options.output, schema);
    }
  }
}
