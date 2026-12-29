import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ConfigurationSourcesService } from "@codebase/processes";

import { DEFAULT_OUTPUT_PATH } from "../../../generator/generator.constants";

import { CONTENT_HASH_SOURCE } from "./cache-inputs.constants";

import type {
  InferredInput,
  ListCacheInputsArguments,
} from "./cache-inputs.types";

/**
 * Lists what must change for a validation to run again.
 *
 * Everything the executor reads is hashed twice: as a file input, which `nx affected` follows, and in a command's output, since Nx hashes no file that is ignored or outside the workspace.
 */
@Injectable()
export class CacheInputsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationSourcesService: ConfigurationSourcesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Builds the command that digests files and folders.
   *
   * A Node program runs everywhere; base64 keeps paths out of the shell.
   */
  private buildHashCommand(locations: readonly string[]): string {
    const program = CONTENT_HASH_SOURCE.replace("LOCATIONS", () =>
      JSON.stringify(locations),
    );
    const encoded = Buffer.from(program).toString("base64");

    return `node -e 'eval(Buffer.from("${encoded}","base64").toString())'`;
  }

  // 🌎 Public Methods

  /** The configuration with every file it imports, the emitted plugin, and the templates. */
  public list(args: ListCacheInputsArguments): InferredInput[] {
    const sources = this.configurationSourcesService
      .list(args.configurationPath)
      // Relative, so that machines sharing a cache name the same files.
      .map((file) =>
        path.relative(args.workspaceRoot, file).replaceAll("\\", "/"),
      );
    const folders = [
      DEFAULT_OUTPUT_PATH,
      ...new Set(
        args.configuration.generators.map(({ templatePath }) => templatePath),
      ),
    ];

    return [
      "default",
      ...sources
        .filter((file) => !file.startsWith("../"))
        .map((file) => `{workspaceRoot}/${file}`),
      ...folders.map((folder) => `{workspaceRoot}/${folder}/**/*`),
      { runtime: this.buildHashCommand([...sources, ...folders]) },
    ];
  }
}
