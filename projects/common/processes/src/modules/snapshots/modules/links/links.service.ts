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
  FOLDER_RANGE,
  NotInstalledError,
  PACKAGE_NAME,
  PLACEHOLDER,
  PNP_FILE,
  SHARED_ENTRIES,
  SKIPPED_FOLDERS,
} from "./links.constants";

import type {
  Dependency,
  LinkArguments,
  Manifest,
  Workspace,
} from "./links.types";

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

  /** Makes a folder. Anything else already there, a link included, stays. */
  private createFolder(folder: string): boolean {
    const found = lstatSync(folder, { throwIfNoEntry: false });

    if (found) {
      return found.isDirectory();
    }

    mkdirSync(folder);

    return true;
  }

  /** Links a name in a `node_modules` folder, unless something holds it or there is nothing to link to. */
  private createLink(modules: string, name: string, target?: string): void {
    // Never through a link the snapshot holds, which may lead anywhere.
    if (
      target === undefined ||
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
    const folders = this.listAncestors(realpathSync(workingDirectory));
    // A `node_modules` of caches alone is a tool's, not an installer's.
    const [nearest, ...others] = folders.filter(
      (folder) =>
        this.listInstalled(path.join(folder, "node_modules")).length > 0,
    );

    if (nearest === undefined) {
      throw new NotInstalledError(
        workingDirectory,
        folders.some((folder) => existsSync(path.join(folder, PNP_FILE))),
      );
    }

    return [nearest, ...others];
  }

  /** What the folders packages are installed in hold of a name. */
  private findInstalled(
    workspace: Workspace,
    name: string,
  ): string | undefined {
    return workspace.hosts
      .flatMap((host) =>
        ["", ".pnpm/node_modules"].map((store) =>
          path.join(host, "node_modules", store, name),
        ),
      )
      .map((link) => this.resolveTarget(workspace, link))
      .find((target) => target !== undefined);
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

  /** What is installed in a `node_modules` folder: packages, and pnpm's store, which a root without dependencies holds alone. */
  private listInstalled(modules: string, scope = ""): string[] {
    const folder = path.join(modules, scope);
    const entries = existsSync(folder)
      ? readdirSync(folder, { withFileTypes: true })
      : [];

    return entries.flatMap((entry) => {
      const name = path.posix.join(scope, entry.name);

      if (entry.name.startsWith(".") && entry.name !== ".pnpm") {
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
    ).flatMap<Dependency>(([dependency, range]) =>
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
      .toSorted()
      .toSorted(
        (left, right) =>
          left.split(path.sep).length - right.split(path.sep).length,
      )
      .map((folder) => this.readManifest(snapshot, folder));
  }

  /**
   * The folder a dependency names or its own link leads to, else an outside package satisfying it, else the snapshot's.
   */
  private resolveDependency(
    workspace: Workspace,
    { folder }: Manifest,
    [name, range]: Dependency,
  ): string | undefined {
    const { manifests, snapshot } = workspace;

    if (FOLDER_RANGE.test(range)) {
      // Ending in a slash, a tarball's path names nothing.
      const own = path.join(
        snapshot,
        folder,
        range.replace(FOLDER_RANGE, ""),
        "/",
      );

      if (this.isInside(own, snapshot) && existsSync(own)) return own;
    }

    const linked = this.resolveTarget(
      workspace,
      path.join(workspace.checkout, folder, "node_modules", name),
    );

    // The installer's own answer for this package, whatever its name or version.
    if (this.isInside(linked ?? "", snapshot)) return linked;

    const installed = linked ?? this.findInstalled(workspace, name);

    if (
      installed !== undefined &&
      !range.startsWith("workspace:") &&
      !this.isInside(installed, snapshot) &&
      this.satisfies(this.readManifest(installed, ""), range)
    ) {
      return installed;
    }

    const copies = manifests
      .filter(
        (manifest) => manifest.name === name && this.satisfies(manifest, range),
      )
      .map((manifest) => path.join(snapshot, manifest.folder));

    // A name alone may be a fixture's, so an installed link chooses first.
    return copies.includes(installed ?? "")
      ? installed
      : (copies[0] ?? installed);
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
    // Packages installed above the repository are found from its root.
    const place = this.isInside(nearest, checkout)
      ? path.relative(checkout, nearest)
      : "";
    const manifests = this.readManifests(snapshot, place);
    const workspace = { checkout, hosts, manifests, snapshot };

    for (const manifest of manifests) {
      const { dependencies, folder } = manifest;
      const source = folder === place ? nearest : path.join(checkout, folder);
      const installed = path.join(source, "node_modules");
      const modules = path.join(snapshot, folder, "node_modules");

      // What it declares goes first, since a name taken stays as it is.
      for (const dependency of dependencies) {
        this.createLink(
          modules,
          dependency[0],
          this.resolveDependency(workspace, manifest, dependency),
        );
      }

      for (const name of [
        ...this.listInstalled(installed),
        ...SHARED_ENTRIES,
      ]) {
        this.createLink(
          modules,
          name,
          this.resolveTarget(workspace, path.join(installed, name)),
        );
      }
    }
  }
}
