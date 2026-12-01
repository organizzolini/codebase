import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { GraphqlSchemaService } from "./graphql-schema.service";

import type { GraphqlSchemaOptions } from "./graphql-schema.types";

/**
 * Writes the GraphQL schema an API serves to a file, or checks that the file is current, for a project's `schema` target.
 *
 * Exits 0 when it wrote or found the file current, and 1 when it is stale.
 */
@Command({
  description:
    "Write or check the schema file an API's root module emits at startup",
  name: "graphql-schema",
})
@Injectable()
export class GraphqlSchemaCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly schemaService: GraphqlSchemaService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(GraphqlSchemaCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--check`, which compares the schema file instead of writing it. */
  @Option({
    description: "Fail when the schema file is stale, and write nothing",
    flags: "-c, --check",
  })
  public parseCheck(): boolean {
    return true;
  }

  /** Parses `--export`, the class the root module file exports. */
  @Option({
    description: "Name of the root module class the file exports",
    flags: "-e, --export <name>",
  })
  public parseExport(value: string): string {
    return value;
  }

  /** Parses `--module`, the file that exports the root module. */
  @Option({
    description: "File that exports the API's root module",
    flags: "-m, --module <file>",
  })
  public parseModule(value: string): string {
    return value;
  }

  /** Parses `--output`, the schema file to write or to compare with. */
  @Option({
    description: "Schema file to write, or to compare with under --check",
    flags: "-o, --output <file>",
  })
  public parseOutput(value: string): string {
    return value;
  }

  /** Writes or checks the schema file, and exits with the outcome. */
  public async run(
    _passedParameters: string[],
    options: GraphqlSchemaOptions = {},
  ): Promise<void> {
    const { export: name, module: file, output } = options;
    if (file === undefined || name === undefined || output === undefined) {
      throw new Error("Name --module, --export, and --output");
    }

    const root = await this.schemaService.load(file, name);
    const settings = this.schemaService.findSettings(root);
    const schema = await this.schemaService.print(root, settings);

    if (options.check !== true) {
      await this.schemaService.write(output, schema);
    } else if (!(await this.schemaService.isCurrent(output, schema))) {
      process.stderr.write(
        `${output} is stale: run the schema target with --configuration=write and commit it.\n`,
      );
      process.exitCode = 1;
    }
  }
}
