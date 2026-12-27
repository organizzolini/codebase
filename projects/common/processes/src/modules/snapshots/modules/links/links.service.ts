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

import {
  DEPENDENCY_FIELDS,
  NotInstalledError,
  PACKAGE_NAME,
  PLACEHOLDER,
  SHARED_ENTRIES,
  SKIPPED_FOLDERS,
} from "./links.constants";

import type { LinkArguments, Manifest, Workspace } from "./links.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Fills a snapshot's `node_modules` folders with links, so workspace packages resolve to its own copies and others to installed ones.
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

  /** A folder's `workspace:` dependencies the snapshot holds, and where. */
  private findCopies(
    { dependencies }: Manifest,
    packages: Map<string, string>,
  ): Map<string, string> {
    return new Map(
      dependencies.flatMap(([name, range]) => {
        const folder = packages.get(name);

        return range.startsWith("workspace:") && folder !== undefined
          ? [[name, folder] as const]
          : [];
      }),
    );
  }

  /** The folders of a snapshot holding a `package.json`, and its root. */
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

  /** Links what only the snapshot declares to the checkout's copy, if any. */
  private linkDeclared(
    { checkout, snapshot }: Workspace,
    { dependencies, folder }: Manifest,
  ): void {
    const installed = path.join(checkout, "node_modules");

    for (const [name, range] of dependencies) {
      if (range.startsWith("workspace:")) {
        continue;
      }

      // The root's own, else the one pnpm hoisted.
      const target =
        this.resolveTarget(
          { checkout, snapshot },
          path.join(installed, name),
        ) ??
        this.resolveTarget(
          { checkout, snapshot },
          path.join(installed, ".pnpm/node_modules", name),
        );

      if (target !== undefined) {
        this.createLink(
          path.join(snapshot, folder, "node_modules"),
          name,
          target,
        );
      }
    }
  }

  /** Recreates the installed links, but no installed copy of a `replaced` name. */
  private linkInstalled(
    workspace: Workspace,
    folder: string,
    replaced: Set<string>,
  ): void {
    const installed = path.join(workspace.checkout, folder, "node_modules");
    const modules = path.join(workspace.snapshot, folder, "node_modules");

    if (!existsSync(installed)) {
      return;
    }

    for (const name of this.listInstalled(installed)) {
      const target = this.resolveTarget(workspace, path.join(installed, name));

      // The snapshot's own package of that name takes an installed copy's place.
      if (
        target !== undefined &&
        (target.startsWith(workspace.snapshot + path.sep) ||
          !replaced.has(name))
      ) {
        this.createLink(modules, name, target);
      }
    }

    for (const name of SHARED_ENTRIES) {
      if (existsSync(path.join(installed, name))) {
        this.createLink(modules, name, path.join(installed, name));
      }
    }
  }

  /** Links each name to the snapshot's package of that name. */
  private linkWorkspace(
    snapshot: string,
    folder: string,
    copies: Map<string, string>,
  ): void {
    for (const [name, copy] of copies) {
      this.createLink(
        path.join(snapshot, folder, "node_modules"),
        name,
        path.join(snapshot, copy),
      );
    }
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
      // No package there for pnpm either, so it declares nothing.
    }

    const fields = new Map(this.listEntries(content));
    const name = fields.get("name");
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
      name:
        typeof name === "string" && PACKAGE_NAME.test(name) ? name : undefined,
    };
  }

  /** The snapshot's packages, shallowest first, as fixtures repeat names. */
  private readManifests(snapshot: string): Manifest[] {
    // The root is one whether or not it has a manifest.
    return ["", ...this.findFolders(snapshot)]
      .toSorted(
        (left, right) =>
          left.split(path.sep).length - right.split(path.sep).length ||
          left.localeCompare(right),
      )
      .map((folder) => this.readManifest(snapshot, folder));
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
    const segments = inside.split(path.sep);

    if (
      segments[0] === ".." ||
      path.isAbsolute(inside) ||
      segments.includes("node_modules")
    ) {
      return real;
    }

    const own = path.join(snapshot, inside);

    return existsSync(own) ? own : undefined;
  }

  // 🌎 Public Methods

  /**
   * Links the packages `root` installed into the snapshot at `directory`, writing nothing in `root`.
   */
  link({ directory, root }: LinkArguments): void {
    const workspace = {
      checkout: realpathSync(root),
      snapshot: realpathSync(directory),
    };

    if (!existsSync(path.join(workspace.checkout, "node_modules"))) {
      throw new NotInstalledError(root);
    }

    const manifests = this.readManifests(workspace.snapshot);
    // Reversed, so the shallowest of a repeated name is the one kept.
    const packages = new Map(
      manifests
        .toReversed()
        .flatMap(({ folder, name }) =>
          name === undefined ? [] : [[name, folder] as const],
        ),
    );

    // Installed links first: a name alone may be a fixture's.
    for (const manifest of manifests) {
      const copies = this.findCopies(manifest, packages);

      this.linkInstalled(workspace, manifest.folder, new Set(copies.keys()));
      this.linkWorkspace(workspace.snapshot, manifest.folder, copies);
      this.linkDeclared(workspace, manifest);
    }
  }
}
