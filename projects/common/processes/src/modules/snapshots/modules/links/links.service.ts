import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  statSync,
  symlinkSync,
} from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import { satisfies } from "semver";

import {
  DEPENDENCY_FIELDS,
  NotInstalledError,
  PACKAGE_NAME,
  PLACEHOLDER,
  PNP_FILE,
  SHARED_ENTRIES,
  SKIPPED_FOLDERS,
} from "./links.constants";

import type { LinkArguments, Manifest, Workspace } from "./links.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Fills a snapshot's `node_modules` folders with links, so packages it holds resolve to its own copies and others to installed ones.
 */
@Injectable()
/* v8 ignore stop */
export class LinksService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Adds a folder's installed links to its targets, but none a package of the snapshot takes the place of. */
  private addInstalled(
    workspace: Workspace,
    installed: string,
    targets: Map<string, string>,
  ): void {
    if (!existsSync(installed)) {
      return;
    }

    const { snapshot } = workspace;

    for (const name of this.listInstalled(installed)) {
      const target = this.resolveTarget(workspace, path.join(installed, name));

      // An installed link into the snapshot knows which package of a name was meant.
      if (
        target !== undefined &&
        (this.isInside(target, snapshot) ||
          !this.isInside(targets.get(name) ?? "", snapshot))
      ) {
        targets.set(name, target);
      }
    }

    for (const name of SHARED_ENTRIES) {
      const entry = path.join(installed, name);

      if (existsSync(entry)) {
        targets.set(name, entry);
      }
    }
  }

  /** Makes a folder. Anything else already there, a link included, stays. */
  private createFolder(folder: string): boolean {
    const found = lstatSync(folder, { throwIfNoEntry: false });

    if (found) {
      return found.isDirectory();
    }

    mkdirSync(folder);

    return true;
  }

  /** Links a name in a `node_modules` folder, unless something holds it. */
  private createLink(modules: string, name: string, target: string): void {
    // Never through a link the snapshot holds, which may lead anywhere.
    if (
      !this.createFolder(modules) ||
      !this.createFolder(path.join(modules, path.dirname(name)))
    ) {
      return;
    }

    const location = path.join(modules, name);

    if (!lstatSync(location, { throwIfNoEntry: false })) {
      // A junction needs no privilege on Windows; elsewhere the type is moot.
      const type = statSync(target).isDirectory() ? "junction" : "file";

      symlinkSync(target, location, type);
    }
  }

  /** The folders of a snapshot holding a `package.json`, its root apart. */
  private findFolders(snapshot: string, folder = ""): string[] {
    const entries = readdirSync(path.join(snapshot, folder), {
      withFileTypes: true,
    });

    return entries.flatMap((entry) => {
      if (entry.isDirectory()) {
        return SKIPPED_FOLDERS.has(entry.name) ||
          entry.name.includes(PLACEHOLDER)
          ? []
          : this.findFolders(snapshot, path.join(folder, entry.name));
      }

      return folder && entry.name === "package.json" ? [folder] : [];
    });
  }

  /** The folders at or above one that packages are installed in, nearest first. */
  private findHosts(workingDirectory: string): [string, ...string[]] {
    const [nearest, ...others] = this.listAncestors(
      realpathSync(workingDirectory),
    ).filter(
      (folder) =>
        this.holds(folder, "node_modules") || this.holds(folder, PNP_FILE),
    );

    // A `node_modules` beside that file holds caches alone.
    if (nearest === undefined || this.holds(nearest, PNP_FILE)) {
      throw new NotInstalledError(workingDirectory, nearest !== undefined);
    }

    return [nearest, ...others];
  }

  /** Whether a folder holds an entry of that name. */
  private holds(folder: string, name: string): boolean {
    return existsSync(path.join(folder, name));
  }

  /** Whether a path is a folder or within it. */
  private isInside(location: string, folder: string): boolean {
    return location === folder || location.startsWith(folder + path.sep);
  }

  /** A folder and every one above it, nearest first. */
  private listAncestors(folder: string): string[] {
    const parent = path.dirname(folder);

    return parent === folder
      ? [folder]
      : [folder, ...this.listAncestors(parent)];
  }

  /** A plain object's entries; nothing for any other value. */
  private listEntries(value: unknown): [string, unknown][] {
    return typeof value === "object" && value !== null && !Array.isArray(value)
      ? Object.entries(value)
      : [];
  }

  /** The names of the packages installed in a `node_modules` folder. */
  private listInstalled(modules: string, scope = ""): string[] {
    const entries = readdirSync(path.join(modules, scope), {
      withFileTypes: true,
    });

    return entries.flatMap((entry) => {
      const name = path.posix.join(scope, entry.name);

      if (entry.name.startsWith(".")) {
        return [];
      }

      if (!scope && entry.name.startsWith("@") && entry.isDirectory()) {
        return this.listInstalled(modules, name);
      }

      // A folder that is no link is a package too.
      return entry.isSymbolicLink() || entry.isDirectory() ? [name] : [];
    });
  }

  /** Reads a folder's `package.json`. A fixture's or template's may not parse. */
  private readManifest(snapshot: string, folder: string): Manifest {
    let content: unknown;

    try {
      content = JSON.parse(
        readFileSync(path.join(snapshot, folder, "package.json"), "utf8"),
      );
    } catch {
      // No package to an installer either, so it declares nothing.
    }

    const fields = new Map(this.listEntries(content));
    const dependencies = DEPENDENCY_FIELDS.flatMap((field) =>
      this.listEntries(fields.get(field)),
    ).flatMap<[string, string]>(([dependency, range]) =>
      PACKAGE_NAME.test(dependency) && typeof range === "string"
        ? [[dependency, range]]
        : [],
    );

    return {
      dependencies,
      folder,
      name: fields.get("name"),
      version: String(fields.get("version")),
    };
  }

  /**
   * The manifests of the snapshot, shallowest first, as fixtures repeat names. The root and `place` count with or without one.
   */
  private readManifests(snapshot: string, place: string): Manifest[] {
    const folders = new Set(["", place, ...this.findFolders(snapshot)]);

    return [...folders]
      .filter((folder) => existsSync(path.join(snapshot, folder)))
      .toSorted(
        (left, right) =>
          left.split(path.sep).length - right.split(path.sep).length ||
          left.localeCompare(right),
      )
      .map((folder) => this.readManifest(snapshot, folder));
  }

  /**
   * What each dependency links to: a package of the snapshot that satisfies its range, else the installed one.
   */
  private resolveDependencies(
    workspace: Workspace,
    { dependencies }: Manifest,
    manifests: readonly Manifest[],
  ): Map<string, string> {
    return new Map(
      dependencies.flatMap(([name, range]) => {
        const copies = manifests
          .filter(
            (manifest) =>
              manifest.name === name && this.satisfies(manifest, range),
          )
          .map(({ folder }) => path.join(workspace.snapshot, folder));
        const installed = workspace.hosts
          .flatMap((host) => [
            path.join(host, "node_modules", name),
            path.join(host, "node_modules/.pnpm/node_modules", name),
          ])
          .map((link) => this.resolveTarget(workspace, link))
          .find((target) => target !== undefined);
        // A name alone may be a fixture's, so an installed link chooses first.
        const target =
          copies.find((copy) => copy === installed) ?? copies[0] ?? installed;

        return target === undefined ? [] : [[name, target] as const];
      }),
    );
  }

  /**
   * What the snapshot links to for an installed link: its own copy of a workspace folder, else the installed package.
   */
  private resolveTarget(
    { checkout, snapshot }: Workspace,
    link: string,
  ): string | undefined {
    let real: string;

    try {
      real = realpathSync(link);
    } catch {
      // Missing or broken, so there is nothing to link to.
      return undefined;
    }

    const inside = path.relative(checkout, real);

    if (
      !this.isInside(real, checkout) ||
      inside.split(path.sep).includes("node_modules")
    ) {
      return real;
    }

    const own = path.join(snapshot, inside);

    return existsSync(own) ? own : undefined;
  }

  /** Whether a package is one a range asks for, however it is written. */
  private satisfies({ version }: Manifest, range: string): boolean {
    return (
      // Only a workspace's own package can answer this one.
      range.startsWith("workspace:") ||
      // Any version at all, a prerelease or none included.
      ["", "*"].includes(range) ||
      satisfies(version, range)
    );
  }

  // 🌎 Public Methods

  /**
   * Links the packages installed for `workingDirectory` into the snapshot at `directory`, writing nothing in `root`.
   */
  link({ directory, root, workingDirectory }: LinkArguments): void {
    const hosts = this.findHosts(workingDirectory);
    const [nearest] = hosts;
    const checkout = realpathSync(root);
    const snapshot = realpathSync(directory);
    const workspace = { checkout, hosts, snapshot };
    // Packages installed above the repository are found from its root.
    const place = this.isInside(nearest, checkout)
      ? path.relative(checkout, nearest)
      : "";
    const manifests = this.readManifests(snapshot, place);

    for (const manifest of manifests) {
      const { folder } = manifest;
      const targets = this.resolveDependencies(workspace, manifest, manifests);
      const source = folder === place ? nearest : path.join(checkout, folder);

      this.addInstalled(workspace, path.join(source, "node_modules"), targets);

      for (const [name, target] of targets) {
        this.createLink(
          path.join(snapshot, folder, "node_modules"),
          name,
          target,
        );
      }
    }
  }
}
