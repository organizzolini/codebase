import { createHash } from "node:crypto";
import path from "node:path";
import { gzipSync } from "node:zlib";

import {
  InstanceDiscoveryService,
  TemplateDiscoveryService,
} from "@conformetry/core";
import { Injectable } from "@nestjs/common";

import { ConfigurationSourcesService } from "@codebase/processes";

import { DEFAULT_OUTPUT_PATH } from "../../../generator/generator.constants";

import {
  CONTENT_HASH_SOURCE,
  FILES_PER_COMMAND,
} from "./cache-inputs.constants";

import type {
  InferredInput,
  ListCacheInputsArguments,
} from "./cache-inputs.types";

/**
 * Lists what must change for a validation to run again: everything the executor reads.
 *
 * File inputs are what `nx affected` follows, yet Nx leaves some files out of them, such as ignored ones. So a command's output hashes every file again, none left out.
 */
@Injectable()
export class CacheInputsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationSourcesService: ConfigurationSourcesService,
    private readonly instanceDiscoveryService: InstanceDiscoveryService,
    private readonly templateDiscoveryService: TemplateDiscoveryService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Builds the command that digests a seed with files and folders.
   *
   * A Node program runs everywhere; base64 keeps paths out of the shell.
   */
  private buildHashCommand(locations: readonly string[], seed = ""): string {
    const program = CONTENT_HASH_SOURCE.replace("LOCATIONS", () =>
      JSON.stringify(locations),
    ).replace("SEED", () => JSON.stringify(seed));
    const encoded = gzipSync(program).toString("base64");

    return `node -e 'eval(require("zlib").unzipSync(Buffer.from("${encoded}","base64")).toString())'`;
  }

  /** What every project's validation reads, and the project's own files. */
  private listShared(args: ListCacheInputsArguments): InferredInput[] {
    const sources = this.configurationSourcesService
      .list(args.configurationPath)
      .map((file) => this.readWorkspacePath(file, args.workspaceRoot));
    const folders = [
      DEFAULT_OUTPUT_PATH,
      ...new Set(
        args.configuration.generators.map(({ templatePath }) => templatePath),
      ),
    ];

    return [
      // Never the `default` input, which a workspace may narrow.
      "{projectRoot}/**/*",
      ...sources
        .filter((file) => !file.startsWith("../"))
        .map((file) => `{workspaceRoot}/${file}`),
      ...folders.map((folder) => `{workspaceRoot}/${folder}/**/*`),
      {
        runtime: this.buildHashCommand(
          [...sources, ...folders],
          createHash("sha256")
            .update(JSON.stringify(args.expectedPlugin))
            .digest("base64"),
        ),
      },
    ];
  }

  /** A path from the workspace root, so that machines sharing a cache name the same files. */
  private readWorkspacePath(file: string, workspaceRoot: string): string {
    return path.relative(workspaceRoot, file).replaceAll("\\", "/");
  }

  // 🌎 Public Methods

  /** The inputs of each project's validation, by the project's folder. */
  public list(args: ListCacheInputsArguments): Map<string, InferredInput[]> {
    const shared = this.listShared(args);
    const templates = this.templateDiscoveryService.collectTemplates({
      configuration: args.configuration,
      workingDirectory: args.workspaceRoot,
    });

    return new Map(
      [...args.instances].map(([projectRoot, instances]) => {
        const files = this.instanceDiscoveryService
          .findDescribedFiles({ instances, templates })
          .map((file) => this.readWorkspacePath(file, args.workspaceRoot));

        return [
          projectRoot,
          [
            ...shared,
            ...files
              .filter((_file, index) => index % FILES_PER_COMMAND === 0)
              .map((_file, index) => ({
                runtime: this.buildHashCommand(
                  files.slice(
                    index * FILES_PER_COMMAND,
                    (index + 1) * FILES_PER_COMMAND,
                  ),
                ),
              })),
          ],
        ];
      }),
    );
  }
}
