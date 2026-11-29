import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { GraphqlSchemaService } from "./graphql-schema.service";

import type { GraphqlSchemaOptions } from "./graphql-schema.types";

/**
 * Writes the GraphQL schema an API serves to the file its root module names,
 * or checks that the file is current, for a project's `schema` target.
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

  constructor(private readonly schemaService: GraphqlSchemaService) {
    super();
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

  /** Writes or checks the schema file, and exits with the outcome. */
  public async run(
    _passedParameters: string[],
    options: GraphqlSchemaOptions = {},
  ): Promise<void> {
    if (options.module === undefined || options.export === undefined) {
      throw new Error("Name the root module with --module and --export");
    }

    const root = await this.schemaService.load(options.module, options.export);
    const settings = this.schemaService.findSettings(root);
    const file = settings.autoSchemaFile;
    if (typeof file !== "string") {
      throw new TypeError(
        `${options.export} sets no autoSchemaFile path on its GraphQLModule`,
      );
    }
    const schema = await this.schemaService.print(
      root,
      settings.buildSchemaOptions,
    );

    if (options.check !== true) {
      await this.schemaService.write(file, schema);
    } else if (!(await this.schemaService.isCurrent(file, schema))) {
      process.stderr.write(
        `${file} is stale: run the schema target with --configuration=write and commit it.\n`,
      );
      process.exitCode = 1;
    }
  }
}
