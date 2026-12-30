import fs from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import {
  FILE_EXTENSION_PATTERN,
  GLOB_WILDCARD_CHARACTERS,
  INSTANCE_KEY_SEPARATOR,
} from "../../instance-discovery.constants";

import type {
  FindGroupInstancesArguments,
  FindInstancesArguments,
  Instance,
} from "../../instance-discovery.types";
import type { ConformetryInstanceGroup } from "@conformetry/interface";

/**
 * Expands instance glob patterns into instances.
 *
 * The globs are the author's assertion of what was generated from a template;
 * nothing is inferred from directory names or marker files, which is what the
 * previous matcher did and what made it repo-specific.
 */
@Injectable()
export class InstanceDiscoveryLocatingService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Derives location substitutions, such as `type`.
   *
   * `type` is the top-level directory; a configured value still wins.
   */
  private deriveLocationSubstitutions(args: {
    instancePath: string;
    name: string;
    workingDirectory: string;
  }): Record<string, string> {
    const [type = ""] = path
      .relative(args.workingDirectory, path.join(args.instancePath, args.name))
      .split(path.sep);

    // An instance at the working directory itself, or outside it, has no
    // top-level directory to answer with; the template's own default or a
    // configured value takes over rather than a nonsense one being invented.
    return type === "" || type === ".." ? {} : { type };
  }

  /**
   * Expands one group's globs, reusing an earlier expansion of the same request.
   *
   * Caching saves a full workspace walk per group.
   */
  private expandGroup(args: {
    cache: Map<string, Instance[]> | undefined;
    group: ConformetryInstanceGroup;
    workingDirectory: string;
  }): Instance[] {
    const { group } = args;
    const request = {
      ...(group.exclude === undefined ? {} : { exclude: group.exclude }),
      patterns: group.patterns ?? [],
      ...(group.substitutions === undefined
        ? {}
        : { substitutions: group.substitutions }),
      ...(group.threshold === undefined ? {} : { threshold: group.threshold }),
      workingDirectory: args.workingDirectory,
    };
    const key = JSON.stringify(request);
    const cached = args.cache?.get(key);

    if (cached !== undefined) {
      return cached;
    }

    const instances = this.findInstances(request);

    args.cache?.set(key, instances);

    return instances;
  }

  /** Expands one pattern, leaving out every path an exclude glob matches. */
  private globEntries(args: {
    exclude?: string[] | undefined;
    pattern: string;
    workingDirectory: string;
  }): fs.Dirent[] {
    const root = path.resolve(args.workingDirectory);
    const entries =
      path.resolve(root, args.pattern) === root
        ? this.readOwnEntry(root)
        : fs.globSync(args.pattern, { cwd: root, withFileTypes: true });

    return entries.filter((entry) => {
      return !this.isExcluded({
        ...args,
        entryPath: path.join(entry.parentPath, entry.name),
      });
    });
  }

  /** Whether an exclude glob matches a found path, workspace-relative. */
  private isExcluded(args: {
    entryPath: string;
    exclude?: string[] | undefined;
    workingDirectory: string;
  }): boolean {
    const relativePath = path.relative(
      args.workingDirectory,
      path.resolve(args.workingDirectory, args.entryPath),
    );

    return (args.exclude ?? []).some((pattern) => {
      return path.matchesGlob(relativePath, pattern);
    });
  }

  /** Returns whether an instance's files are inside a folder. */
  private isInside(args: { instance: Instance; rootPath: string }): boolean {
    const relativePath = path.relative(
      args.rootPath,
      this.resolveInstanceFolder(args.instance),
    );

    return (
      relativePath !== ".." &&
      !relativePath.startsWith(`..${path.sep}`) &&
      !path.isAbsolute(relativePath)
    );
  }

  /** The working directory as its parent lists it, since no glob matches where it starts. */
  private readOwnEntry(root: string): fs.Dirent[] {
    return fs
      .readdirSync(path.dirname(root), { withFileTypes: true })
      .filter((entry) => entry.name === path.basename(root));
  }

  /**
   * Returns the literal suffix a pattern ends with, or `""` if none.
   *
   * A file's name is what the glob did not spell out.
   */
  private resolveGlobSuffix(pattern: string): string {
    const basename = path.basename(pattern);
    const wildcardIndex = Math.max(
      ...GLOB_WILDCARD_CHARACTERS.map((character) => {
        return basename.lastIndexOf(character);
      }),
    );

    return wildcardIndex === -1 ? "" : basename.slice(wildcardIndex + 1);
  }

  /**
   * Derives an instance's name.
   *
   * Minus the glob's suffix, `differences.service.ts` and `differences.service.unit.test.ts` both give `differences`.
   */
  private resolveName(args: {
    entryName: string;
    isDirectory: boolean;
    suffix: string;
  }): string {
    if (args.isDirectory) {
      return args.entryName;
    }

    if (args.suffix !== "" && args.entryName.endsWith(args.suffix)) {
      return args.entryName.slice(0, -args.suffix.length);
    }

    return args.entryName.replace(FILE_EXTENSION_PATTERN, "");
  }

  // 🌎 Public Methods

  /**
   * Expands groups into the instances inside one folder.
   *
   * First match wins: an instance two groups both locate is kept once. The file scope is part of its identity, because a service and a resolver share a name yet are different instances of different templates.
   */
  public findGroupInstances(args: FindGroupInstancesArguments): Instance[] {
    const seenInstances = new Set<string>();

    return args.groups
      .flatMap((group) => {
        return this.expandGroup({
          cache: args.cache,
          group,
          workingDirectory: args.workingDirectory,
        });
      })
      .filter((instance) => {
        return this.isInside({ instance, rootPath: args.rootPath });
      })
      .filter((instance) => {
        const key = [
          instance.path,
          instance.name,
          (instance.fileScope ?? []).join(","),
        ].join(":");

        if (seenInstances.has(key)) {
          return false;
        }

        seenInstances.add(key);

        return true;
      });
  }

  /**
   * Expands every pattern into one instance per distinct path, name, and scope kind.
   *
   * Same-name file matches merge into one scoped instance.
   */
  public findInstances(args: FindInstancesArguments): Instance[] {
    const fileScopesByKey = new Map<string, Set<string> | undefined>();

    for (const pattern of args.patterns) {
      const suffix = this.resolveGlobSuffix(pattern);

      for (const entry of this.globEntries({ ...args, pattern })) {
        const isDirectory = entry.isDirectory();
        const entryPath = path.join(entry.parentPath, entry.name);

        // Always the parent, whether the glob matched a directory or a file:
        // a template that produces a folder contains that folder, so the tree
        // is laid over the folder's parent either way.
        const instancePath = entry.parentPath;
        const name = this.resolveName({
          entryName: entry.name,
          isDirectory,
          suffix,
        });
        const key = [
          instancePath,
          name,
          isDirectory ? "directory" : "file",
        ].join(INSTANCE_KEY_SEPARATOR);

        if (isDirectory) {
          fileScopesByKey.set(key, undefined);
          continue;
        }

        const fileScope = fileScopesByKey.get(key) ?? new Set<string>();

        fileScope.add(entryPath);
        fileScopesByKey.set(key, fileScope);
      }
    }

    return [...fileScopesByKey.entries()]
      .toSorted(([left], [right]) => left.localeCompare(right))
      .map(([key, fileScope]) => {
        const [instancePath = "", name = ""] = key.split(
          INSTANCE_KEY_SEPARATOR,
        );

        return {
          ...(fileScope === undefined
            ? {}
            : { fileScope: [...fileScope].toSorted() }),
          name,
          // Spelled out rather than shorthand: `path` is the node module in
          // this scope, so the shorthand would bind the import.
          path: instancePath,
          substitutions: {
            ...this.deriveLocationSubstitutions({
              instancePath,
              name,
              workingDirectory: args.workingDirectory,
            }),
            ...args.substitutions,
          },
          ...(args.threshold === undefined
            ? {}
            : { threshold: args.threshold }),
        };
      });
  }

  /** The folder an instance's files are in: its own, or for a file instance the one around it. */
  public resolveInstanceFolder(instance: Instance): string {
    return instance.fileScope === undefined
      ? path.join(instance.path, instance.name)
      : instance.path;
  }
}
