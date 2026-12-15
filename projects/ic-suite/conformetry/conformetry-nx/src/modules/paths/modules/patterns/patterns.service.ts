import path from "node:path";

import { InputError } from "@conformetry/configuration";
import { Injectable } from "@nestjs/common";

import { GLOB_SEGMENT_PATTERN } from "../../../scope/scope.constants";

import type { AllowedDirectories } from "../../paths.types";

/**
 * Matches directories against the glob-like patterns a generator's instances use.
 *
 * `*` stands for part of one folder name and `**` for any number of folders, so a directory can be checked against where a generator's instances may live.
 */
@Injectable()
export class PatternsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Matches directory segments against pattern segments, honouring `**`. */
  private matchesSegments(args: {
    directorySegments: string[];
    patternSegments: string[];
  }): boolean {
    const [segment, ...restPattern] = args.patternSegments;

    if (segment === undefined) {
      return args.directorySegments.length === 0;
    }

    if (segment === "**") {
      return (
        args.directorySegments.some((_, skipped) => {
          return this.matchesSegments({
            directorySegments: args.directorySegments.slice(skipped),
            patternSegments: restPattern,
          });
        }) ||
        this.matchesSegments({
          directorySegments: [],
          patternSegments: restPattern,
        })
      );
    }

    const [first, ...restDirectory] = args.directorySegments;

    return (
      first !== undefined &&
      this.toSegmentExpression(segment).test(first) &&
      this.matchesSegments({
        directorySegments: restDirectory,
        patternSegments: restPattern,
      })
    );
  }

  /** Escapes a segment so only `*` acts as a wildcard in it. */
  private toSegmentExpression(segment: string): RegExp {
    const escaped = segment
      .split("*")
      .map((part) => part.replaceAll(/[$()+.?[\\\]^{|}]/g, String.raw`\$&`))
      .join("[^/]*");

    return new RegExp(`^${escaped}$`);
  }

  // 🌎 Public Methods

  /** Refuses a destination the generator's instances are not found in. */
  public assertDirectoryAllowed(args: {
    allowedDirectories: AllowedDirectories | undefined;
    directory: string;
    generatorName: string | undefined;
    workspaceRoot: string;
  }): void {
    if (args.allowedDirectories?.enforced !== true) {
      return;
    }

    const relativeDirectory = path
      .relative(args.workspaceRoot, args.directory)
      .split(path.sep)
      .join("/");

    if (
      args.allowedDirectories.patterns.some((pattern) => {
        return this.matchesDirectoryPattern({
          directory: relativeDirectory,
          pattern,
        });
      })
    ) {
      return;
    }

    throw new InputError(
      `Generator ${args.generatorName} cannot generate into ${relativeDirectory === "" ? "the workspace root" : relativeDirectory}. Allowed directories: ${args.allowedDirectories.patterns.join(", ")}.`,
    );
  }

  /**
   * Whether a workspace-relative directory is one a pattern admits.
   *
   * `*` matches part of one folder name, while `**` matches any number of folders.
   */
  public matchesDirectoryPattern(args: {
    directory: string;
    pattern: string;
  }): boolean {
    return this.matchesSegments({
      directorySegments: path.posix.normalize(args.directory).split("/"),
      patternSegments: args.pattern.split("/"),
    });
  }

  /** The folder a pattern points at before its first glob segment. */
  public staticDirectoryPrefix(pattern: string): string {
    const segments = pattern.split("/");
    const globIndex = segments.findIndex((segment) =>
      GLOB_SEGMENT_PATTERN.test(segment),
    );

    return (globIndex === -1 ? segments : segments.slice(0, globIndex)).join(
      "/",
    );
  }
}
