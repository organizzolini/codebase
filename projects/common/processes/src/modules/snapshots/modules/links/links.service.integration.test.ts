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

import { PNP_FILE } from "./links.constants";
import { LinksService } from "./links.service";

/** A package's manifest. */
const manifest = (
  name: string,
  dependencies: Record<string, string> = {},
  version?: string,
): string => JSON.stringify({ dependencies, name, version });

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

/** A checkout as npm installs it: every link at `folder`'s root, ranges plain. */
function createHoistedWorkspace(
  folder: string,
  snapshotFiles: Record<string, string>,
): { directory: string; root: string } {
  const root = realpathSync(createTemporaryDirectory("links-checkout"));
  const directory = realpathSync(createTemporaryDirectory("links-snapshot"));
  const place = (name: string): string => path.join(folder, name);

  writeFileTree(root, {
    [place("node_modules/external/package.json")]: manifest("external"),
    [place("node_modules/library/package.json")]: manifest(
      "library",
      {},
      "9.0.0",
    ),
    [place("packages/core/package.json")]: manifest("core", {}, "1.2.0"),
  });
  symlink(root, place("node_modules/core"), place("packages/core"));
  writeFileTree(
    directory,
    Object.fromEntries(
      Object.entries(snapshotFiles).map(([name, text]) => [place(name), text]),
    ),
  );

  return { directory, root };
}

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

/** Links a snapshot with the service, from the checkout's root by default. */
async function link({
  directory,
  root,
  workingDirectory = root,
}: {
  directory: string;
  root: string;
  workingDirectory?: string;
}): Promise<void> {
  const { instance } = await buildTestingModule(LinksService);
  const service: LinksService = instance;

  service.link({ directory, root, workingDirectory });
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

  it.each(["*", "", "^1.0.0", "1.x", ">=1.1.0 <2", "workspace:^"])(
    "links a dependency asking for `%s` to the snapshot's package satisfying it",
    async (range) => {
      expect.hasAssertions();

      // Renamed since, so nothing the checkout installed has this name.
      const { directory, root } = createHoistedWorkspace("", {
        "packages/app/package.json": manifest("app", { renamed: range }),
        "packages/core/package.json": manifest("renamed", {}, "1.2.0"),
      });
      await link({ directory, root });

      expect(
        realpathSync(path.join(directory, "packages/app/node_modules/renamed")),
      ).toBe(path.join(directory, "packages/core"));
    },
  );

  it.each([
    ["the installed package", "^9.0.0", "node_modules/library"],
    ["the installed package", "catalog:", "node_modules/library"],
    ["the snapshot's", "~2.0.0", "packages/library"],
    ["the deeper one satisfying it", "^3.0.0", "packages/fixtures/library"],
  ])("links to %s for %s", async (_, range, expected) => {
    expect.hasAssertions();

    const { directory, root } = createHoistedWorkspace("", {
      "packages/app/package.json": manifest("app", { library: range }),
      "packages/fixtures/library/package.json": manifest(
        "library",
        {},
        "3.0.0",
      ),
      "packages/library/package.json": manifest("library", {}, "2.0.1"),
    });
    await link({ directory, root });

    expect(
      realpathSync(path.join(directory, "packages/app/node_modules/library")),
    ).toBe(path.join(expected.startsWith("node") ? root : directory, expected));
  });

  it("keeps the package a hoisted link names over a fixture repeating it", async () => {
    expect.hasAssertions();

    const { directory, root } = createHoistedWorkspace("", {
      "fixtures/core/package.json": manifest("core", {}, "1.2.0"),
      "packages/app/package.json": manifest("app", { core: "^1.0.0" }),
      "packages/core/package.json": manifest("core", {}, "1.2.0"),
    });
    await link({ directory, root });

    expect(
      realpathSync(path.join(directory, "packages/app/node_modules/core")),
    ).toBe(path.join(directory, "packages/core"));
  });

  it.each([
    ["^18.0.0", "18.3.1", "18.0.0"],
    ["*", "18.3.1", undefined],
    ["*", undefined, "18.0.0"],
  ])(
    "keeps an installed package satisfying `%s` at %s over a fixture at %s",
    async (range, installed, fixture) => {
      expect.hasAssertions();

      const { directory, root } = createHoistedWorkspace("", {
        "packages/app/package.json": manifest("app", {
          own: range,
          react: range,
        }),
        "test/fixtures/own/package.json": manifest("own", {}, fixture),
        "test/fixtures/react/package.json": manifest("react", {}, fixture),
      });
      const places = {
        own: "packages/app/node_modules/own",
        react: "node_modules/react",
      };
      writeFileTree(root, {
        [`${places.own}/package.json`]: manifest("own", {}, installed),
        [`${places.react}/package.json`]: manifest("react", {}, installed),
      });
      await link({ directory, root });

      expect(
        Object.keys(places).map((name) =>
          realpathSync(path.join(directory, "packages/app/node_modules", name)),
        ),
      ).toStrictEqual(Object.values(places).map((at) => path.join(root, at)));
    },
  );

  it.each([
    { name: "core", range: "^1.0.0", title: "too new", version: "2.0.0" },
    { name: "core", range: "^1.0.0", title: "unversioned", version: undefined },
    {
      name: "alias",
      range: "workspace:core@*",
      title: "aliased",
      version: "2.0.0",
    },
  ])(
    "follows a package's own link to a workspace package, $title, over a package of the name",
    async ({ name, range, version }) => {
      expect.hasAssertions();

      const { directory, root } = createHoistedWorkspace("", {
        "fixtures/named/package.json": manifest(name, {}, "1.0.0"),
        "packages/app/package.json": manifest("app", { [name]: range }),
        "packages/core/package.json": manifest("core", {}, version),
      });
      symlink(root, `packages/app/node_modules/${name}`, "packages/core");
      await link({ directory, root });

      expect(
        realpathSync(path.join(directory, "packages/app/node_modules", name)),
      ).toBe(path.join(directory, "packages/core"));
    },
  );

  it("leaves a link found only at the root to the version asked for", async () => {
    expect.hasAssertions();

    const { directory, root } = createHoistedWorkspace("", {
      "fixtures/core/package.json": manifest("core", {}, "1.0.0"),
      "packages/app/package.json": manifest("app", { core: "^1.0.0" }),
      "packages/core/package.json": manifest("core", {}, "2.0.0"),
    });
    await link({ directory, root });

    expect(
      realpathSync(path.join(directory, "packages/app/node_modules/core")),
    ).toBe(path.join(directory, "fixtures/core"));
  });

  it.each([".", "projects/app"])(
    "links a pnpm workspace whose root depends on nothing, run from %s",
    async (folder) => {
      expect.hasAssertions();

      const { directory, root } = createWorkspace();

      for (const name of readdirSync(path.join(root, "node_modules"))) {
        if (![".modules.yaml", ".pnpm"].includes(name)) {
          rmSync(path.join(root, "node_modules", name), { recursive: true });
        }
      }

      const workingDirectory = path.join(root, folder);
      await link({ directory, root, workingDirectory });

      expect(
        realpathSync(
          path.join(directory, "projects/app/node_modules/external"),
        ),
      ).toBe(path.join(root, stored("external")));
      expect(readdirSync(path.join(directory, "node_modules"))).toStrictEqual([
        ".modules.yaml",
        ".pnpm",
      ]);
    },
  );

  it.each(["file:", "link:", "portal:"])(
    "links a `%s` dependency to the folder it names in the snapshot",
    async (protocol) => {
      expect.hasAssertions();

      const { directory, root } = createHoistedWorkspace("", {
        "packages/app/package.json": manifest("app", {
          external: `${protocol}../../../outside`,
          library: `${protocol}../moved`,
          tarball: `${protocol}../core.tgz`,
        }),
        "packages/core.tgz": "",
        "packages/moved/package.json": manifest("library", {}, "2.0.0"),
      });
      await link({ directory, root });
      const installed = path.join(directory, "packages/app/node_modules");

      expect(readdirSync(installed).toSorted()).toStrictEqual([
        "external",
        "library",
      ]);
      expect(realpathSync(path.join(installed, "library"))).toBe(
        path.join(directory, "packages/moved"),
      );
      expect(realpathSync(path.join(installed, "external"))).toBe(
        path.join(root, "node_modules/external"),
      );
    },
  );

  it("links a prerelease only where its range names one, as npm does", async () => {
    expect.hasAssertions();

    const { directory, root } = createHoistedWorkspace("", {
      "packages/app/package.json": manifest("app", {
        library: "^1.2.0-beta.0",
      }),
      "packages/library/package.json": manifest("library", {}, "1.2.0-beta.1"),
      "packages/other/package.json": manifest("other", { library: "^1.0.0" }),
    });
    await link({ directory, root });

    expect(
      ["app", "other"].map((name) =>
        realpathSync(
          path.join(directory, "packages", name, "node_modules/library"),
        ),
      ),
    ).toStrictEqual([
      path.join(directory, "packages/library"),
      path.join(root, "node_modules/library"),
    ]);
  });

  it.each(["frontend", "frontend/packages/app"])(
    "links the packages of a workspace in a subfolder, run from %s",
    async (folder) => {
      expect.hasAssertions();

      const { directory, root } = createHoistedWorkspace("frontend", {
        "packages/app/package.json": manifest("app", { external: "1.0.0" }),
        "packages/core/package.json": manifest("core", {}, "1.2.0"),
      });
      const workingDirectory = path.join(root, folder);
      mkdirSync(workingDirectory, { recursive: true });
      await link({ directory, root, workingDirectory });
      const installed = path.join(directory, "frontend/node_modules");

      expect(existsSync(path.join(directory, "node_modules"))).toBe(false);
      expect(realpathSync(path.join(installed, "external"))).toBe(
        path.join(root, "frontend/node_modules/external"),
      );
      expect(realpathSync(path.join(installed, "core"))).toBe(
        path.join(directory, "frontend/packages/core"),
      );
      expect(
        realpathSync(
          path.join(directory, "frontend/packages/app/node_modules/external"),
        ),
      ).toBe(path.join(root, "frontend/node_modules/external"));
    },
  );

  it("links nothing at a subfolder the snapshot lacks", async () => {
    expect.hasAssertions();

    const { directory, root } = createHoistedWorkspace("frontend", {});
    await link({
      directory,
      root,
      workingDirectory: path.join(root, "frontend"),
    });

    expect(readdirSync(directory)).toStrictEqual([]);
  });

  it("links packages installed above the repository at the snapshot's root", async () => {
    expect.hasAssertions();

    const { directory, root } = createHoistedWorkspace("", {
      "package.json": manifest("nested"),
    });
    const nested = path.join(root, "nested");
    mkdirSync(nested);
    await link({ directory, root: nested, workingDirectory: nested });

    expect(realpathSync(path.join(directory, "node_modules/external"))).toBe(
      path.join(root, "node_modules/external"),
    );
  });

  it("says what is missing, naming no package manager", async () => {
    expect.hasAssertions();

    const { directory, root } = createWorkspace();
    rmSync(path.join(root, "node_modules"), { recursive: true });

    await expect(link({ directory, root })).rejects.toThrow(NotInstalledError);
    await expect(link({ directory, root })).rejects.toThrow(
      `No node_modules folder in ${root} or above it`,
    );
    await expect(link({ directory, root })).rejects.not.toThrow(
      /pnpm|npm|yarn|Plug/i,
    );
    expect(existsSync(path.join(directory, "node_modules"))).toBe(false);
  });

  it.each([
    ["no node_modules", {}],
    ["one holding only caches", { "node_modules/.cache/entry": "" }],
  ])("says Plug'n'Play is not supported, given %s", async (_, files) => {
    expect.hasAssertions();

    const root = realpathSync(createTemporaryDirectory("links-checkout"));
    const directory = realpathSync(createTemporaryDirectory("links-snapshot"));
    writeFileTree(root, { [PNP_FILE]: "", ...files });

    await expect(link({ directory, root })).rejects.toThrow(
      /Plug'n'Play, which is not supported/,
    );
  });

  it("refuses a Plug'n'Play workspace run from a package holding caches alone", async () => {
    expect.hasAssertions();

    const root = realpathSync(createTemporaryDirectory("links-checkout"));
    const directory = realpathSync(createTemporaryDirectory("links-snapshot"));
    writeFileTree(root, {
      "packages/app/node_modules/.vite/entry": "",
      [PNP_FILE]: "",
    });

    await expect(
      link({
        directory,
        root,
        workingDirectory: path.join(root, "packages/app"),
      }),
    ).rejects.toThrow(/Plug'n'Play, which is not supported/);
  });

  it.each(["packages/app", "."])(
    "links what is installed beside a leftover Plug'n'Play file, run from %s",
    async (folder) => {
      expect.hasAssertions();

      const { directory, root } = createHoistedWorkspace("", {
        "package.json": manifest("root"),
      });
      writeFileTree(root, {
        "packages/app/node_modules/.vite/entry": "",
        [PNP_FILE]: "",
      });
      await link({
        directory,
        root,
        workingDirectory: path.join(root, folder),
      });

      expect(realpathSync(path.join(directory, "node_modules/external"))).toBe(
        path.join(root, "node_modules/external"),
      );
    },
  );

  it("links packages installed below a Plug'n'Play workspace", async () => {
    expect.hasAssertions();

    const { directory, root } = createWorkspace();
    const nested = path.join(root, "nested");
    writeFileTree(root, {
      "nested/node_modules/own/package.json": manifest("own"),
      [PNP_FILE]: "",
    });
    writeFileTree(directory, { "nested/package.json": manifest("nested") });
    await link({ directory, root, workingDirectory: nested });

    expect(realpathSync(path.join(directory, "nested/node_modules/own"))).toBe(
      path.join(nested, "node_modules/own"),
    );
  });
});
