import path from "node:path";

import { ConfigurationModule, ConfigurationService } from "@callidescope/input";
import { describe, expect, it, vi } from "vitest";

import { SidesService } from "@codebase/processes";
import { loadTypescriptInChildren } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  comparedRepository,
  projectFiles,
  WORKSPACE_CONFIGURATION,
} from "../../../../../testing/branch-repository";
import { RUN_MODULES } from "../../../../../testing/modules";
import { CallidescopeService } from "../../../callidescope/callidescope.service";

import { NothingComparedError } from "./branch-comparison.constants";

/** A command reaching a library two calls deep. */
const APP = {
  "src/index.ts": `
    import { read } from "../../lib/src/index";

    export function start(): void { read(); }
    export function other(): void { read(); }
  `,
};

/** The library's one stack. */
const LIBRARY = {
  "src/index.ts": `
    export function read(): void { parse(); }
    function parse(): void {}
  `,
};

/** The library alone. */
const LIBRARY_PROJECT = projectFiles("lib", LIBRARY);

/** The library alone, its manifest naming it. */
const NAMED_LIBRARY = projectFiles("lib", {
  ...LIBRARY,
  "package.json": '{ "name": "lib" }',
});

/** The library's stack, one call deeper. */
const DEEPER = `
    export function read(): void { parse(); }
    function parse(): void { check(); }
    function check(): void {}
  `;

/** What two refs with the same call stacks give. */
const UNCHANGED = { created: [], deleted: [], unresolved: [], updated: [] };

/** A single project at the root, judged by the workspace's own configuration. */
const ROOT_PROJECT = {
  "src/index.ts": LIBRARY["src/index.ts"],
  "tsconfig.json": LIBRARY_PROJECT["packages/lib/tsconfig.json"] ?? "",
};

/** Two projects, the first calling the second. */
const FILES = { ...projectFiles("app", APP), ...LIBRARY_PROJECT };

/** For tests that run git, or start a process per side, loading TypeScript. */
const PROCESSES = { timeout: 30_000 };

describe("branchComparisonService (integration)", PROCESSES, () => {
  it("finds nothing comparing a commit with itself", async () => {
    expect.hasAssertions();

    const repository = await comparedRepository(FILES);

    await expect(
      repository.compare({ base: "HEAD", head: "HEAD" }),
    ).resolves.toStrictEqual({
      created: [],
      deleted: [],
      unresolved: [],
      updated: [],
    });
    expect(repository.sides).toHaveLength(2);
  });

  it("reports a deeper library as the one cause of every stack it moved", async () => {
    expect.hasAssertions();

    const repository = await comparedRepository(FILES);
    repository.write({
      "packages/lib/src/index.ts": `
        export function read(): void { parse(); }
        function parse(): void { check(); }
        function check(): void {}
      `,
    });

    const { created, updated } = await repository.compare();

    expect(created).toStrictEqual([]);
    expect(updated).toContainEqual(
      expect.objectContaining({
        address: "packages/lib/src/index.ts#parse",
        entryPoints: [
          "packages/app/src/index.ts#other",
          "packages/app/src/index.ts#start",
          "packages/lib/src/index.ts#read",
        ],
      }),
    );
  });

  it("follows a renamed file, and reports the project only the branch has", async () => {
    expect.hasAssertions();

    const repository = await comparedRepository(FILES);
    repository.git("mv", "packages/lib/src/index.ts", "packages/lib/src/a.ts");
    repository.write({
      ...projectFiles("extra", {
        "src/index.ts":
          "export function go(): void { on(); }\nfunction on(): void {}\n",
      }),
      "packages/app/src/index.ts": APP["src/index.ts"].replace("index", "a"),
    });

    const { created, deleted, updated } = await repository.compare({
      directories: ["packages/app", "packages/lib", "packages/extra"],
    });

    expect(created.map(({ address }) => address)).toStrictEqual([
      "packages/extra/src/index.ts#go",
    ]);
    expect([deleted, updated]).toStrictEqual([[], []]);
  });

  it.each([
    { directories: ["packages/moved"], what: "alone" },
    { directories: ["packages/lib"], what: "alone, by the folder it left" },
    {
      directories: ["packages/lib", "packages/moved"],
      what: "by both folders",
    },
    { directories: [], what: "with every project" },
  ])(
    "reads a moved project's stacks as the same, compared $what",
    async ({ directories }) => {
      expect.hasAssertions();

      const repository = await comparedRepository(NAMED_LIBRARY);
      repository.git("mv", "packages/lib", "packages/moved");
      repository.write({ "packages/moved/src/index.ts": DEEPER });

      const { created, deleted, updated } = await repository.compare({
        directories,
      });

      expect([created, deleted]).toStrictEqual([[], []]);
      expect(updated).toStrictEqual([
        expect.objectContaining({
          address: "packages/moved/src/index.ts#parse",
          entryPoints: ["packages/moved/src/index.ts#read"],
          projectName: "packages/moved",
        }),
      ]);
    },
  );

  it("follows a moved project whose manifest was rewritten, compared alone", async () => {
    expect.hasAssertions();

    const repository = await comparedRepository(NAMED_LIBRARY);
    repository.git("mv", "packages/lib", "packages/moved");
    repository.write({
      "packages/moved/package.json": JSON.stringify({
        description: "Nothing the old manifest said.",
        name: "moved",
        version: "2.0.0",
      }),
    });

    await expect(
      repository.compare({ directories: ["packages/moved"] }),
    ).resolves.toStrictEqual(UNCHANGED);
  });

  it("follows a moved project the configuration names", async () => {
    expect.hasAssertions();

    const repository = await comparedRepository(NAMED_LIBRARY);
    repository.git("mv", "packages/lib", "packages/moved");
    repository.write({
      "callidescope.config.js": WORKSPACE_CONFIGURATION.replace(
        "export default {",
        'export default { directories: ["packages/moved"],',
      ),
    });

    await expect(repository.compare()).resolves.toStrictEqual(UNCHANGED);
  });

  it("compares a project that stayed alone, whatever else moved", async () => {
    expect.hasAssertions();

    const repository = await comparedRepository({
      ...NAMED_LIBRARY,
      ...projectFiles("other", { "package.json": '{ "name": "other" }' }),
    });
    repository.git("mv", "packages/other", "packages/moved");
    repository.write({ "packages/lib/src/index.ts": DEEPER });

    const { created, deleted, updated } = await repository.compare({
      directories: ["packages/lib"],
    });

    expect([created, deleted]).toStrictEqual([[], []]);
    expect(updated.map(({ address }) => address)).toStrictEqual([
      "packages/lib/src/index.ts#parse",
    ]);
  });

  it("takes no moved project for the new one in the folder it left", async () => {
    expect.hasAssertions();

    const repository = await comparedRepository(NAMED_LIBRARY);
    repository.git("mv", "packages/lib", "packages/moved");
    repository.write(
      projectFiles("lib", {
        "package.json": '{ "name": "new" }',
        "src/new.ts":
          "export function go(): void { on(); }\nfunction on(): void {}\n",
      }),
    );

    const { created, deleted, updated } = await repository.compare({
      directories: ["packages/lib"],
    });

    expect(created.map(({ address }) => address)).toStrictEqual([
      "packages/lib/src/new.ts#go",
    ]);
    expect([deleted, updated]).toStrictEqual([[], []]);
  });

  it.each([
    { deleted: ["read"], directories: [], what: "among all" },
    { deleted: [], directories: ["packages/lib"], what: "alone" },
  ])(
    "takes no deleted project for the new one in its folder, $what",
    async ({ deleted, directories }) => {
      expect.hasAssertions();

      const repository = await comparedRepository({
        ...NAMED_LIBRARY,
        "packages/lib/src/last.ts": "export const last = 1;\n",
        "packages/lib/src/more.ts": "export const more = 2;\n",
        "packages/lib/src/other.ts": "export const other = 3;\n",
        "packages/lib/src/third.ts": "export const third = 4;\n",
      });
      repository.git("rm", "-r", "--quiet", "packages/lib");
      repository.write(
        projectFiles("lib", {
          "package.json": '{ "name": "new" }',
          "src/index.ts": DEEPER,
        }),
      );

      const comparison = await repository.compare({ directories });
      const name = ({ address }: { address: string }): string | undefined =>
        address.split("#")[1];

      expect(comparison.created.map((stack) => name(stack))).toStrictEqual([
        "read",
      ]);
      expect(comparison.deleted.map((stack) => name(stack))).toStrictEqual(
        deleted,
      );
      expect(comparison.updated).toStrictEqual([]);
    },
  );

  it("shows nothing of a project moved into the folder of a deleted one", async () => {
    expect.hasAssertions();

    const repository = await comparedRepository({
      ...NAMED_LIBRARY,
      ...projectFiles("old", {
        "package.json": '{ "name": "old" }',
        "src/index.ts":
          "export function go(): void { on(); }\nfunction on(): void {}\n",
      }),
    });
    repository.git("rm", "-r", "--quiet", "packages/old");
    repository.git("mv", "packages/lib", "packages/old");

    const { created, deleted, updated } = await repository.compare();

    expect([created, updated]).toStrictEqual([[], []]);
    expect(deleted.map(({ address }) => address)).toStrictEqual([
      "packages/old/src/index.ts#go",
    ]);
  });

  it("finds a declared address through a rename, and says which resolves nowhere", async () => {
    expect.hasAssertions();

    const declaring = (file: string, ...names: string[]): string =>
      projectFiles("lib", {})["packages/lib/callidescope.config.js"]?.replace(
        "addresses: []",
        `addresses: ${JSON.stringify(names.map((name) => `${file}#${name}`))}`,
      ) ?? "";
    const before = "packages/lib/src/index.ts";
    const after = "packages/lib/src/a.ts";
    const repository = await comparedRepository({
      ...FILES,
      "packages/lib/callidescope.config.js": declaring(before, "read"),
    });
    repository.git("mv", before, after);
    repository.write({
      [after]: `${LIBRARY["src/index.ts"]}\nexport function added(): void {}`,
      "packages/app/src/index.ts": APP["src/index.ts"].replace("index", "a"),
      "packages/lib/callidescope.config.js": declaring(after, "read", "added"),
    });

    await expect(repository.compare()).resolves.toStrictEqual({
      created: [],
      deleted: [],
      unresolved: [
        {
          address: `${after}#added`,
          kind: "not-found",
          projectName: "packages/lib",
          side: "before",
        },
      ],
      updated: [],
    });
  });

  it("finds a declared address whose file moved in from another project", async () => {
    expect.hasAssertions();

    const declaring =
      projectFiles("app", {})["packages/app/callidescope.config.js"]?.replace(
        "addresses: []",
        'addresses: ["packages/app/src/moved.ts#moved"]',
      ) ?? "";
    const repository = await comparedRepository({
      ...FILES,
      "packages/lib/src/moved.ts": "export function moved(): void {}\n",
    });
    repository.git(
      "mv",
      "packages/lib/src/moved.ts",
      "packages/app/src/moved.ts",
    );
    repository.write({ "packages/app/callidescope.config.js": declaring });

    await expect(repository.compare()).resolves.toMatchObject({
      unresolved: [],
    });
  });

  it("compares the working tree with a base written in an older format", async () => {
    expect.hasAssertions();

    const repository = await comparedRepository({
      ...FILES,
      "callidescope.config.js": "export default { tsconfig: 'old' };\n",
      "packages/lib/callidescope.config.js": "export default { depth: 3 };\n",
    });
    repository.write({
      "callidescope.config.js": WORKSPACE_CONFIGURATION,
      "packages/lib/callidescope.config.js":
        projectFiles("lib", {})["packages/lib/callidescope.config.js"] ?? "",
    });

    await expect(repository.compare()).resolves.toStrictEqual({
      created: [],
      deleted: [],
      unresolved: [],
      updated: [],
    });
  });

  it.each([
    { directories: ["packages/app", "packages/lib"], what: "asked for" },
    { directories: [], what: "of the whole workspace" },
  ])(
    "names the project and side that cannot be read, $what",
    async ({ directories }) => {
      expect.hasAssertions();

      const broken = JSON.stringify({ compilerOptions: { target: "nope" } });
      const repository = await comparedRepository({
        ...FILES,
        "packages/lib/tsconfig.json": broken,
      });
      repository.write({
        "packages/lib/tsconfig.json":
          projectFiles("lib", {})["packages/lib/tsconfig.json"] ?? "",
      });

      await expect(repository.compare({ directories })).rejects.toThrow(
        /❌ the side before the branch could not be measured: Could not read packages\/lib\/tsconfig\.json: /,
      );
    },
  );

  it("refuses a directory that holds a project on neither side", async () => {
    expect.hasAssertions();

    const repository = await comparedRepository(FILES);

    await expect(
      repository.compare({ directories: ["packages/gone"] }),
    ).rejects.toThrow("neither side holds a project at packages/gone");
  });

  it("refuses a configured directory that holds a project on neither side", async () => {
    expect.hasAssertions();

    const repository = await comparedRepository({
      ...FILES,
      "callidescope.config.js": WORKSPACE_CONFIGURATION.replace(
        "export default {",
        'export default { directories: ["packages/gone"],',
      ),
    });

    await expect(repository.compare()).rejects.toThrow(
      "neither side holds a project at packages/gone",
    );
  });

  it.each([
    { directories: [], files: {}, what: "holds a project" },
    {
      directories: ["packages/lib"],
      files: {
        ...LIBRARY_PROJECT,
        "callidescope.config.js": WORKSPACE_CONFIGURATION.replace(
          "export default {",
          'export default { exclude: ["packages/**"],',
        ),
      },
      what: "traces the one named",
    },
  ])(
    "refuses to compare when neither side $what",
    async ({ directories, files }) => {
      expect.hasAssertions();

      const repository = await comparedRepository(files);

      await expect(repository.compare({ directories })).rejects.toThrow(
        NothingComparedError,
      );
    },
  );

  it.each([
    {
      change: "that others came to lie beneath",
      created: ["packages/lib/src/index.ts#read"],
      deleted: ["src/index.ts#read"],
      files: ROOT_PROJECT,
      written: LIBRARY_PROJECT,
    },
    {
      change: "that neither side traces",
      created: [],
      deleted: [],
      files: { ...ROOT_PROJECT, ...LIBRARY_PROJECT },
      written: { "src/index.ts": DEEPER },
    },
  ])(
    "compares an optional root $change on the side tracing it",
    async ({ created, deleted, files, written }) => {
      expect.hasAssertions();

      const repository = await comparedRepository(files);
      repository.write(written);

      await expect(
        repository.compare({
          directories: ["packages/lib"],
          optionalDirectories: ["."],
        }),
      ).resolves.toMatchObject({
        created: created.map((address) => ({ address })),
        deleted: deleted.map((address) => ({ address })),
        updated: [],
      });
    },
  );

  it("measures a side as the checkout is measured", async () => {
    expect.hasAssertions();

    const files = {
      ...FILES,
      ...projectFiles("app", {
        ...APP,
        "src/ignored.ts": "export function ignored(): void {}\n",
      }),
    };
    const repository = await comparedRepository({
      ...files,
      ".callidescopeignore": "packages/app/src/ignored.ts\n",
    });

    await repository.compare({ base: "HEAD", head: "HEAD" });

    const { module } = await buildTestingModule(CallidescopeService, {
      imports: [...RUN_MODULES, ConfigurationModule],
    });
    const service: CallidescopeService = module.get(CallidescopeService);
    const configurationService = await module.resolve(ConfigurationService);
    const configurationPath = path.join(
      repository.root,
      "callidescope.config.js",
    );
    const { configuration } = await configurationService.loadConfigurationFile({
      configurationPath,
    });
    // The checkout, measured where it stands, with its own ignore file.
    const { callStacks } = await service.measure({
      configuration,
      configurationPath,
      directories: [],
      workspaceRoot: repository.root,
    });

    expect(repository.sides).toStrictEqual([
      { absent: [], callStacks, unresolved: [] },
      { absent: [], callStacks, unresolved: [] },
    ]);
    expect(callStacks.callables.map(({ address }) => address)).not.toContain(
      "packages/app/src/ignored.ts#ignored",
    );
  });

  it("compares a workspace that sits inside its repository", async () => {
    expect.hasAssertions();

    const workspace = Object.fromEntries(
      Object.entries({
        "callidescope.config.js": WORKSPACE_CONFIGURATION,
        ...LIBRARY_PROJECT,
      }).map(([file, content]) => [`nested/${file}`, content]),
    );
    const repository = await comparedRepository(workspace);
    repository.git(
      "mv",
      "nested/packages/lib/src/index.ts",
      "nested/packages/lib/src/a.ts",
    );

    await expect(
      repository.compare({
        workingDirectory: path.join(repository.root, "nested"),
      }),
    ).resolves.toStrictEqual({
      created: [],
      deleted: [],
      unresolved: [],
      updated: [],
    });
  });

  it("fails when a side writes nothing to compare", async () => {
    expect.hasAssertions();

    const repository = await comparedRepository(FILES);
    vi.spyOn(SidesService.prototype, "exchange").mockResolvedValueOnce({
      after: undefined,
      before: undefined,
    });

    await expect(repository.compare()).rejects.toThrow(
      expect.objectContaining({ name: "UnmeasuredSideError" }),
    );
  });

  it(
    "compares two sides measured in processes of their own",
    PROCESSES,
    async () => {
      expect.hasAssertions();

      loadTypescriptInChildren(
        path.resolve(
          import.meta.dirname,
          "../../../../../configuration/tsconfig.json",
        ),
      );
      const repository = await comparedRepository(FILES, { processes: true });
      repository.write({
        "packages/lib/src/index.ts": "export function read(): void {}\n",
      });

      const { deleted } = await repository.compare();

      expect(deleted.map(({ address }) => address)).toStrictEqual([
        "packages/lib/src/index.ts#read",
      ]);
    },
  );
});
