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
  CONFIGURATION_MARK,
  CONTENT_HASH_SOURCE,
  MAXIMUM_COMMAND_LENGTH,
} from "./cache-inputs.constants";

import type {
  AssertInputsInferredArguments,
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
   * Builds the commands that digest a seed with files and folders.
   *
   * `sh` and `cmd.exe` read double quotes alike; base64 holds nothing they expand.
   */
  private buildHashCommands(
    locations: readonly string[],
    seed = "",
    mark = "",
  ): InferredInput[] {
    if (locations.length === 0) return [];

    const program = CONTENT_HASH_SOURCE.replace("LOCATIONS", () =>
      JSON.stringify(locations),
    ).replace("SEED", () => JSON.stringify(seed));
    const encoded = gzipSync(program).toString("base64");
    const runtime = `node -e "eval(require('zlib').unzipSync(Buffer.from('${encoded}','base64')).toString())" ${mark}`;

    if (runtime.length <= MAXIMUM_COMMAND_LENGTH || locations.length === 1) {
      return [{ runtime: runtime.trimEnd() }];
    }

    const middle = Math.ceil(locations.length / 2);

    return [locations.slice(0, middle), locations.slice(middle)].flatMap(
      (half) => this.buildHashCommands(half, seed, mark),
    );
  }

  /** Names the configuration a command was inferred from, in letters no shell expands. */
  private buildMark(configurationPath: string, workspaceRoot: string): string {
    const file = this.readWorkspacePath(configurationPath, workspaceRoot);

    return `${CONFIGURATION_MARK}${Buffer.from(file).toString("base64url")}`;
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
      ...this.buildHashCommands(
        [...sources, ...folders],
        createHash("sha256")
          .update(JSON.stringify(args.expectedPlugin))
          .digest("base64"),
        this.buildMark(args.configurationPath, args.workspaceRoot),
      ),
    ];
  }

  /** A path from the workspace root, so that machines sharing a cache name the same files. */
  private readWorkspacePath(file: string, workspaceRoot: string): string {
    return path.relative(workspaceRoot, file).replaceAll("\\", "/");
  }

  // 🌎 Public Methods

  /** Refuses a target whose cached result would outlive what the run reads. */
  public assertInputsInferred(args: AssertInputsInferredArguments): void {
    const { configurationPath, target, workspaceRoot } = args;

    // Nx reuses no result of a target that does not ask it to.
    if (target?.cache !== true) return;

    const marks = (target.inputs ?? []).flatMap((input) =>
      typeof input === "object" && "runtime" in input
        ? input.runtime.split(" ").slice(-1)
        : [],
    );

    if (marks.includes(this.buildMark(configurationPath, workspaceRoot))) {
      return;
    }

    if (marks.some((mark) => mark.startsWith(CONFIGURATION_MARK))) {
      throw new Error(
        `The target's cached result depends on another configuration, so ${this.readWorkspacePath(configurationPath, workspaceRoot)} was not read. Register @conformetry/nx once more in nx.json, with that configurationPath and a validateTargetName of its own.`,
      );
    }

    throw new Error(
      'The target is cached, but its `inputs` lack those @conformetry/nx infers, so a cached pass would outlive a change, and nothing was checked. If nx.json or the project overrides the `inputs` of an inferred target, add "..." to them, which keeps the inferred ones. If the target is written by hand, use the inferred one, or set its `cache` to false.',
    );
  }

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

        return [projectRoot, [...shared, ...this.buildHashCommands(files)]];
      }),
    );
  }
}
