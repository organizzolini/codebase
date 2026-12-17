import path from "node:path";

import { Injectable } from "@nestjs/common";

import { GLOB_SEGMENT_PATTERN } from "./instance-discovery-directories.constants";

/**
 * Matches directories against instance glob patterns.
 *
 * Where `InstanceDiscoveryLocatingService` expands globs against the disk, this answers for a directory that may not exist yet, so a host can say where a new instance may go.
 */
@Injectable()
export class InstanceDiscoveryDirectoriesService {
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

  /** The folder a pattern points at before its first glob segment, extended globs included. */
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
