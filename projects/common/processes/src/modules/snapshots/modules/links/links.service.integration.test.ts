import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readlinkSync,
  realpathSync,
  rmSync,
  symlinkSync,
} from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

// The package's surface, which callers name these from.
import { NotInstalledError } from "../../../../index";

import { LinksService } from "./links.service";

/** A package's manifest. */
const manifest = (
  name: string,
  dependencies: Record<string, string> = {},
): string => JSON.stringify({ dependencies, name });

/** The folder `.pnpm` keeps an external package in. */
const stored = (name: string): string =>
  `node_modules/.pnpm/${name.replace("/", "+")}@1.0.0/node_modules/${name}`;

/** The files of a workspace of `app`, `core` and `gone`. */
const PROJECTS = {
  "package.json": manifest("root"),
  "projects/app/package.json": manifest("app", {
    "@scope/core": "workspace:*",
    external: "1.0.0",
    gone: "workspace:*",
  }),
  "projects/core/package.json": manifest("@scope/core"),
};

/** A checkout as pnpm installs it, and a snapshot of its files. */
function createWorkspace(snapshotFiles: Record<string, string> = {}): {
  directory: string;
  root: string;
} {
  const root = realpathSync(createTemporaryDirectory("links-checkout"));
  const directory = realpathSync(createTemporaryDirectory("links-snapshot"));

  writeFileTree(root, {
    ...PROJECTS,
    [`${stored("@types/node")}/package.json`]: manifest("@types/node"),
    [`${stored("external")}/package.json`]: manifest("external"),
    [`${stored("hoisted")}/package.json`]: manifest("hoisted"),
    [`${stored("rooted")}/package.json`]: manifest("rooted"),
    "node_modules/.bin/tool": "",
    "node_modules/.cache/entry": "",
    "node_modules/.modules.yaml": "",
    "node_modules/real-folder/index.js": "",
    "node_modules/stray-file": "",
    "projects/app/node_modules/.bin/tool": "",
    "projects/app/node_modules/.vite/entry": "",
    "projects/gone/package.json": manifest("gone"),
  });
  symlink(root, "projects/app/node_modules/@scope/core", "projects/core");
  symlink(root, "projects/app/node_modules/external", stored("external"));
  symlink(root, "projects/app/node_modules/gone", "projects/gone");
  symlink(root, "projects/app/node_modules/broken", "nowhere");
  symlink(root, "node_modules/@types/node", stored("@types/node"));
  symlink(root, "node_modules/rooted", stored("rooted"));
  symlink(root, "node_modules/.pnpm/node_modules/hoisted", stored("hoisted"));
  writeFileTree(directory, { ...PROJECTS, ...snapshotFiles });

  return { directory, root };
}

/** Links a snapshot with the service. */
async function link(workspace: {
  directory: string;
  root: string;
}): Promise<void> {
  const { instance } = await buildTestingModule(LinksService);
  const service: LinksService = instance;

  service.link(workspace);
}

/** Every entry under a folder, with where each link points. */
function list(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const location = path.join(folder, entry.name);

    if (entry.isSymbolicLink()) {
      return [`${location} -> ${readlinkSync(location)}`];
    }

    return entry.isDirectory() ? list(location) : [location];
  });
}

/** Links `location` to `target`, both relative to `root`. */
function symlink(root: string, location: string, target: string): void {
  const link = path.join(root, location);

  mkdirSync(path.dirname(link), { recursive: true });
  symlinkSync(path.join(root, target), link);
}

describe(LinksService, () => {
  it("links a workspace package to the snapshot's own copy", async () => {
    expect.hasAssertions();

    const { directory, root } = createWorkspace();
    await link({ directory, root });
    const installed = path.join(directory, "projects/app/node_modules");

    expect(realpathSync(path.join(installed, "@scope/core"))).toBe(
      path.join(directory, "projects/core"),
    );
    expect(lstatSync(path.join(installed, "@scope")).isDirectory()).toBe(true);
  });

  it("links an external package to the checkout's installed copy", async () => {
    expect.hasAssertions();

    const { directory, root } = createWorkspace();
    await link({ directory, root });

    expect(
      realpathSync(path.join(directory, "projects/app/node_modules/external")),
    ).toBe(path.join(root, stored("external")));
    expect(realpathSync(path.join(directory, "node_modules/@types/node"))).toBe(
      path.join(root, stored("@types/node")),
    );
  });

  it("leaves out what the snapshot lacks, broken links and caches", async () => {
    expect.hasAssertions();

    // The snapshot never held `projects/gone`, which the checkout installed.
    const { directory, root } = createWorkspace();
    await link({ directory, root });

    expect(
      readdirSync(path.join(directory, "projects/app/node_modules")).toSorted(),
    ).toStrictEqual([".bin", "@scope", "external"]);
    expect(
      readdirSync(path.join(directory, "node_modules")).toSorted(),
    ).toStrictEqual([
      ".bin",
      ".modules.yaml",
      ".pnpm",
      "@types",
      "real-folder",
      "rooted",
    ]);
  });

  it("links the store and the commands to the checkout's", async () => {
    expect.hasAssertions();

    const { directory, root } = createWorkspace();
    await link({ directory, root });
    const entries = [
      "node_modules/.bin",
      "node_modules/.modules.yaml",
      "node_modules/.pnpm",
      "projects/app/node_modules/.bin",
    ];

    expect(
      entries.map((entry) => readlinkSync(path.join(directory, entry))),
    ).toStrictEqual(entries.map((entry) => path.join(root, entry)));
  });

  it("links a project and dependencies the checkout has not installed", async () => {
    expect.hasAssertions();

    const { directory, root } = createWorkspace({
      "a/fixtures/core/package.json": manifest("@scope/core"),
      "projects/new/package.json": JSON.stringify({
        dependencies: { "@scope/core": "workspace:*", rooted: "1.0.0" },
        devDependencies: { hoisted: "catalog:" },
        name: "new",
        optionalDependencies: { absent: "1.0.0", unknown: "workspace:*" },
        peerDependencies: { "@types/node": "*" },
      }),
    });
    await link({ directory, root });
    const installed = path.join(directory, "projects/new/node_modules");

    expect(
      ["@scope/core", "rooted", "hoisted", "@types/node"].map((name) =>
        realpathSync(path.join(installed, name)),
      ),
    ).toStrictEqual([
      path.join(directory, "projects/core"),
      path.join(root, stored("rooted")),
      path.join(root, stored("hoisted")),
      path.join(root, stored("@types/node")),
    ]);
    expect(readdirSync(installed).toSorted()).toStrictEqual([
      "@scope",
      "@types",
      "hoisted",
      "rooted",
    ]);
  });

  it("redirects an installed workspace link into the snapshot", async () => {
    expect.hasAssertions();

    const { directory, root } = createWorkspace();
    // No manifest declares it, so only the installed link can place it.
    symlink(root, "node_modules/tooling", "projects/core");
    await link({ directory, root });

    expect(realpathSync(path.join(directory, "node_modules/tooling"))).toBe(
      path.join(directory, "projects/core"),
    );
  });

  it("links a package installed as a real folder to the checkout's", async () => {
    expect.hasAssertions();

    const { directory, root } = createWorkspace();
    writeFileTree(root, { "node_modules/@scope/unlinked/index.js": "" });
    await link({ directory, root });
    const names = ["real-folder", "@scope/unlinked"];

    expect(
      names.map((name) =>
        realpathSync(path.join(directory, "node_modules", name)),
      ),
    ).toStrictEqual(names.map((name) => path.join(root, "node_modules", name)));
  });

  it("keeps an installed workspace link over a fixture repeating its name", async () => {
    expect.hasAssertions();

    const { directory, root } = createWorkspace({
      "fixtures/package.json": manifest("@scope/core"),
    });
    await link({ directory, root });

    expect(
      realpathSync(
        path.join(directory, "projects/app/node_modules/@scope/core"),
      ),
    ).toBe(path.join(directory, "projects/core"));
  });

  it("follows a workspace package the snapshot moved", async () => {
    expect.hasAssertions();

    const { directory, root } = createWorkspace();
    rmSync(path.join(directory, "projects/core"), { recursive: true });
    writeFileTree(directory, {
      "projects/moved/package.json": manifest("@scope/core"),
    });
    await link({ directory, root });

    expect(
      realpathSync(
        path.join(directory, "projects/app/node_modules/@scope/core"),
      ),
    ).toBe(path.join(directory, "projects/moved"));
  });

  it("prefers the snapshot's package over an installed copy of a workspace dependency", async () => {
    expect.hasAssertions();

    const { directory, root } = createWorkspace({
      "projects/app/package.json": manifest("app", {
        external: "workspace:*",
      }),
      "projects/external/package.json": manifest("external"),
    });
    await link({ directory, root });

    expect(
      realpathSync(path.join(directory, "projects/app/node_modules/external")),
    ).toBe(path.join(directory, "projects/external"));
  });

  it("links nothing in a template's folder, which pnpm never installs", async () => {
    expect.hasAssertions();

    const { directory, root } = createWorkspace({
      "templates/service/{{name}}/package.json": manifest("template", {
        "@scope/core": "workspace:*",
        external: "1.0.0",
      }),
    });
    await link({ directory, root });

    expect(
      readdirSync(path.join(directory, "templates/service/{{name}}")),
    ).toStrictEqual(["package.json"]);
  });

  it("ignores manifests it cannot read and names that are not packages", async () => {
    expect.hasAssertions();

    const { directory, root } = createWorkspace({
      "templates/empty/package.json": "null",
      "templates/odd/package.json": '{"dependencies": [], "name": 1}',
      "templates/raw/package.json": "{{name}}",
      "templates/up/package.json": manifest("up", {
        "../../escaped": "1.0.0",
        ".bin": "1.0.0",
      }),
    });
    await link({ directory, root });

    expect(existsSync(path.join(directory, "templates/up/node_modules"))).toBe(
      false,
    );
    expect(existsSync(path.join(directory, "templates/escaped"))).toBe(false);
  });

  it("writes nothing through links the snapshot already holds", async () => {
    expect.hasAssertions();

    const { directory, root } = createWorkspace();
    symlinkSync(
      path.join(root, "projects/core"),
      path.join(directory, "projects/app/node_modules"),
    );
    mkdirSync(path.join(directory, "node_modules"));
    symlinkSync(
      path.join(root, "projects/core"),
      path.join(directory, "node_modules/@types"),
    );
    const before = list(root);
    await link({ directory, root });
    await link({ directory, root });

    expect(list(root)).toStrictEqual(before);
  });

  it("leaves the checkout untouched when the snapshot is removed", async () => {
    expect.hasAssertions();

    const { directory, root } = createWorkspace();
    const before = list(root);
    await link({ directory, root });
    rmSync(directory, { force: true, recursive: true });

    expect(list(root)).toStrictEqual(before);
  });

  it("says to install when the checkout has no packages", async () => {
    expect.hasAssertions();

    const { directory, root } = createWorkspace();
    rmSync(path.join(root, "node_modules"), { recursive: true });

    await expect(link({ directory, root })).rejects.toThrow(NotInstalledError);
    await expect(link({ directory, root })).rejects.toThrow(/pnpm install/);
    expect(existsSync(path.join(directory, "node_modules"))).toBe(false);
  });
});
