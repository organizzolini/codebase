import { symlinkSync } from "node:fs";
import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import {
  ExecutionService,
  LinksService,
  ScratchService,
  SnapshotsService,
} from "@codebase/processes";
import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { HclSyntaxService } from "../../../syntax/modules/hcl-syntax/hcl-syntax.service";
import { ScriptSyntaxService } from "../../../syntax/modules/script-syntax/script-syntax.service";
import { SyntaxService } from "../../../syntax/syntax.service";
import { ProjectsService } from "../projects/projects.service";

import { ItemsService } from "./items.service";
import { NamesService } from "./modules/names/names.service";

import type { ItemSearch, TreeItem } from "./items.types";
import type { ResolvedCodometerChangeType } from "@codometer/input";

const PROVIDERS = [
  HclSyntaxService,
  NamesService,
  ProjectsService,
  ScriptSyntaxService,
  ExecutionService,
  LinksService,
  ScratchService,
  SnapshotsService,
  SyntaxService,
];

/** A resolved type, as the configuration would have filled it in. */
function changeType(
  overrides: Partial<ResolvedCodometerChangeType> = {},
): ResolvedCodometerChangeType {
  return {
    changes: ["created", "updated", "deleted", "moved"],
    countsIgnored: false,
    emoji: "🧱",
    exclude: [],
    extent: "file",
    files: ["**/*.ts"],
    folders: [],
    label: "file",
    name: {
      from: "file",
      prefix: undefined,
      selectors: [],
      trimSuffix: undefined,
    },
    plural: "files",
    selector: undefined,
    ...overrides,
  };
}

/** A type whose items are declarations a selector finds. */
function declarationType(
  selector: string,
  overrides: Partial<ResolvedCodometerChangeType> = {},
): ResolvedCodometerChangeType {
  return changeType({
    extent: "declaration",
    label: "class",
    name: {
      from: "declaration",
      prefix: undefined,
      selectors: [],
      trimSuffix: undefined,
    },
    selector,
    ...overrides,
  });
}

/** A type whose items are whole folders. */
function folderType(
  folders: string,
  overrides: Partial<ResolvedCodometerChangeType> = {},
): ResolvedCodometerChangeType {
  return changeType({
    extent: "folder",
    files: [],
    folders: [folders],
    label: "skill",
    name: {
      from: "folder",
      prefix: undefined,
      selectors: [],
      trimSuffix: undefined,
    },
    ...overrides,
  });
}

describe(ItemsService, () => {
  let service: ItemsService;

  /** Writes a tree and searches it, every file changed unless told. */
  function find(
    files: Record<string, string>,
    types: ResolvedCodometerChangeType[],
    options: {
      changed?: string[];
      ignore?: string[];
      links?: Record<string, string>;
    } = {},
  ): ItemSearch {
    const directory = createTemporaryDirectory("codometer-items");
    const links = Object.entries(options.links ?? {});
    writeFileTree(directory, files);

    for (const [link, target] of links) {
      symlinkSync(target, path.join(directory, link));
    }

    const paths = [
      ...Object.keys(files),
      ...links.map(([link]) => link),
    ].toSorted();

    return service.find({
      changedPaths: options.changed ?? paths,
      settings: {
        ignore: options.ignore ?? [],
        projects: {
          configuration: "codometer.config.ts",
          marker: "**/project.json",
        },
        types,
      },
      snapshot: { directory, paths },
    });
  }

  /** Each item as `type name path`. */
  function listed({ items }: ItemSearch): string[] {
    return items.map(
      (item: TreeItem) => `${item.type} ${item.name} ${item.path}`,
    );
  }

  beforeAll(async () => {
    const { instance } = await buildTestingModule(ItemsService, {
      providers: PROVIDERS,
    });
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ItemsService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(ItemsService);
  });

  it("describes a declaration with its span and project", () => {
    const source = "const a = 1;\nexport class Alpha {}\n";

    expect(
      find({ "apps/shop/project.json": "{}", "apps/shop/src/a.ts": source }, [
        declarationType("ClassDeclaration"),
      ]),
    ).toStrictEqual({
      failures: [],
      items: [
        {
          extent: { kind: "declaration", path: "apps/shop/src/a.ts" },
          name: "Alpha",
          path: "apps/shop/src/a.ts",
          project: "shop",
          span: { end: source.length - 1, start: 13 },
          type: "class",
        },
      ],
      unreadTypes: [],
    });
  });

  it("reads only the files that can matter", () => {
    const broken = "class {";
    const search = find(
      {
        "a/changed.ts": "class Changed {}",
        "a/same.ts": broken,
        "b/other.module.ts": broken,
        "c/1-step-up.sql": "",
        "c/1-step.ts": "class Step {}",
        "c/2-step.ts": broken,
        "d/e/changed.sql": "",
        "d/owner.ts": "class Owner {}",
      },
      [
        declarationType("ClassDeclaration"),
        declarationType("ClassDeclaration", {
          extent: "folder",
          files: ["d/*.ts", "b/*.ts"],
          label: "module",
        }),
        declarationType("ClassDeclaration", {
          extent: "stem",
          files: ["c/*.ts"],
          label: "step",
        }),
      ],
      { changed: ["a/changed.ts", "c/1-step-up.sql", "d/e/changed.sql"] },
    );

    expect(search.failures).toStrictEqual([]);
    expect(listed(search)).toStrictEqual([
      "class Changed a/changed.ts",
      "step Step c/1-step.ts",
      "module Owner d/owner.ts",
    ]);
  });

  it("says where each extent is", () => {
    const { items } = find(
      { "src/thing/thing.ts": "class Thing {}" },
      (["declaration", "file", "folder", "stem"] as const).map((extent) =>
        declarationType("ClassDeclaration", { extent, label: extent }),
      ),
    );

    expect(items.map(({ extent, span }) => [extent, span])).toStrictEqual([
      [
        { kind: "declaration", path: "src/thing/thing.ts" },
        { end: 14, start: 0 },
      ],
      [{ kind: "file", path: "src/thing/thing.ts" }, undefined],
      [{ kind: "folder", path: "src/thing" }, undefined],
      [{ kind: "stem", path: "src/thing/thing" }, undefined],
    ]);
  });

  it("makes a matching folder one item and lets nothing else look inside", () => {
    const search = find(
      {
        "skills/outer/inner/deep.ts": "",
        "skills/outer/{{name}}.module.ts": "class {",
      },
      [
        folderType("skills/**"),
        folderType("**/inner", { label: "inner" }),
        declarationType("ClassDeclaration"),
        changeType(),
      ],
      { changed: ["skills/outer/inner/deep.ts"] },
    );

    expect(search).toStrictEqual({
      failures: [],
      items: [
        {
          extent: { kind: "folder", path: "skills/outer" },
          name: "outer",
          path: "skills/outer",
          project: "codebase",
          span: undefined,
          type: "skill",
        },
      ],
      unreadTypes: [],
    });
  });

  it("lists a folder under every type that matches it, unless excluded", () => {
    expect(
      listed(
        find({ "skills/a/x.md": "", "skills/b/x.md": "" }, [
          folderType("skills/*", { exclude: ["skills/b"] }),
          folderType("skills/*", { label: "twin" }),
        ]),
      ),
    ).toStrictEqual(["skill a skills/a", "twin a skills/a", "twin b skills/b"]);
  });

  it("leaves a folder alone when nothing in it changed", () => {
    expect(
      find({ "skills/a/x.md": "", "y.ts": "" }, [folderType("skills/*")], {
        changed: ["y.ts"],
      }).items,
    ).toStrictEqual([]);
  });

  it("declares nothing from an ignored file unless the type counts it", () => {
    expect(
      listed(
        find(
          { "skills/a/x.md": "", "src/a.test.ts": "" },
          [
            changeType(),
            changeType({ countsIgnored: true, label: "counted" }),
            folderType("skills/*"),
            folderType("skills/*", { countsIgnored: true, label: "kept" }),
          ],
          { ignore: ["**/*.test.ts", "**/*.md"] },
        ),
      ),
    ).toStrictEqual(["kept a skills/a", "counted a.test.ts src/a.test.ts"]);
  });

  it("skips what a type excludes", () => {
    expect(
      listed(
        find({ "a.ts": "", "vendor/b.ts": "" }, [
          changeType({ exclude: ["vendor/**"] }),
        ]),
      ),
    ).toStrictEqual(["file a.ts a.ts"]);
  });

  it("lets one file declare items of several types", () => {
    expect(
      listed(
        find({ "a.ts": "class Alpha {}\nfunction beta() {}" }, [
          declarationType("ClassDeclaration"),
          declarationType("FunctionDeclaration", { label: "function" }),
          changeType(),
        ]),
      ),
    ).toStrictEqual([
      "class Alpha a.ts",
      "function beta a.ts",
      "file a.ts a.ts",
    ]);
  });

  it("names a project after the nearest folder above, else codebase", () => {
    const { items } = find(
      {
        "apps/project.json": "{}",
        "apps/shop/project.json": "{}",
        "apps/shop/skills/a/x.md": "",
        "apps/shop/src/a.ts": "",
        "apps/z.ts": "",
        "other.ts": "",
      },
      [changeType(), folderType("**/skills/*"), folderType("apps/shop")],
      { changed: ["apps/z.ts", "other.ts"] },
    );
    const nested = find(
      { "apps/shop/project.json": "{}", "apps/shop/src/a.ts": "" },
      [folderType("apps/shop")],
    );

    expect(items.map(({ project }) => project)).toStrictEqual([
      "apps",
      "codebase",
    ]);
    expect(nested.items[0]?.project).toBe("shop");
  });

  it.each([
    ["a method's key", "class A { run() {} }", "MethodDefinition", "run"],
    ["a call's callee", "boot();", "CallExpression", "boot"],
  ])("names a declaration by %s", (_, source, selector, name) => {
    expect(
      find({ "a.ts": source }, [declarationType(selector)]).items[0]?.name,
    ).toBe(name);
  });

  it("names a Terraform block by its labels, and an attribute by itself", () => {
    const { items } = find(
      { "main.tf": 'resource "bucket" "logs" {\n  size = 1\n}\n' },
      [
        declarationType("Block", { files: ["**/*.tf"] }),
        declarationType("Attribute", { files: ["**/*.tf"] }),
      ],
    );

    expect(items.map(({ name }) => name)).toStrictEqual([
      "bucket.logs",
      "size",
    ]);
  });

  it("names a folder's file item by its folder", () => {
    expect(
      find({ "apps/shop/project.json": "{}" }, [
        changeType({
          extent: "folder",
          files: ["**/project.json"],
          name: {
            from: "folder",
            prefix: undefined,
            selectors: [],
            trimSuffix: undefined,
          },
        }),
      ]).items[0]?.name,
    ).toBe("shop");
  });

  it("names an item by the first selector finding a value inside it", () => {
    const source = [
      "class A { @Query({ name: 'first' }) one() {} }",
      "class B { @Query() two() {} }",
    ].join("\n");
    const type = declarationType("MethodDefinition", {
      name: {
        from: "declaration",
        prefix: undefined,
        selectors: [
          "Decorator Property[key.name='alias'] > Literal.value",
          "Decorator Property[key.name='name'] > Literal.value",
        ],
        trimSuffix: undefined,
      },
    });

    expect(
      find({ "a.ts": source }, [type]).items.map(({ name }) => name),
    ).toStrictEqual(["first", "two"]);
  });

  it("puts the nearest preceding prefix in front of a name", () => {
    const source = [
      "@Resolver(() => Alpha) class A { one() {} }",
      "@Resolver(() => Beta) class B { two() {} }",
    ].join("\n");
    const prefix = "Decorator ArrowFunctionExpression > Identifier.body";
    const method = declarationType("MethodDefinition", {
      name: {
        from: "declaration",
        prefix,
        selectors: [],
        trimSuffix: undefined,
      },
    });
    const file = changeType({
      label: "resolver",
      name: { from: "file", prefix, selectors: [], trimSuffix: ".ts" },
    });

    expect(
      find({ "a.ts": source }, [method, file]).items.map(({ name }) => name),
    ).toStrictEqual(["Alpha.one", "Beta.two", "Alpha.a"]);
  });

  it.each([
    [
      "a later class with no value",
      [
        "@Scope(() => Alpha) class A { one() {} }",
        "@Scope('Beta') class B { two() {} }",
      ],
      ["Alpha.one", "two"],
    ],
    [
      "an earlier class with no value",
      [
        "@Scope() class A { one() {} }",
        "@Scope(() => Beta) class B { two() {} }",
      ],
      ["one", "Beta.two"],
    ],
  ])("takes no prefix from another class for %s", (_, lines, expected) => {
    const type = declarationType("MethodDefinition", {
      name: {
        from: "declaration",
        prefix: "Decorator ArrowFunctionExpression > Identifier.body",
        selectors: [],
        trimSuffix: undefined,
      },
    });

    expect(
      find({ "a.ts": lines.join("\n") }, [type]).items.map(({ name }) => name),
    ).toStrictEqual(expected);
  });

  it("takes a class item's prefix from itself alone", () => {
    const type = declarationType("ClassDeclaration", {
      name: {
        from: "declaration",
        prefix: "Decorator > CallExpression > Literal",
        selectors: [],
        trimSuffix: undefined,
      },
    });

    expect(
      find({ "a.ts": "@Scope('a') class A {}\nclass B {}" }, [type]).items.map(
        ({ name }) => name,
      ),
    ).toStrictEqual(["a.A", "B"]);
  });

  it("takes the first prefix when none precedes, and none when none match", () => {
    const type = declarationType("FunctionDeclaration", {
      name: {
        from: "declaration",
        prefix: "VariableDeclarator > Literal",
        selectors: [],
        trimSuffix: undefined,
      },
    });
    const { items } = find(
      {
        "a.ts": "function a() {}\nconst x = 'late', y = 'later';",
        "b.ts": "function b() {}",
      },
      [type],
    );

    expect(items.map(({ name }) => name)).toStrictEqual(["late.a", "b"]);
  });

  it("trims a suffix, but never the whole name", () => {
    const type = changeType({
      name: {
        from: "file",
        prefix: undefined,
        selectors: [],
        trimSuffix: ".module.ts",
      },
    });

    expect(
      find({ "a/.module.ts": "", "shop.module.ts": "" }, [
        { ...type, files: ["**/*.ts", "**/.module.ts"] },
      ]).items.map(({ name }) => name),
    ).toStrictEqual([".module.ts", "shop"]);
  });

  it.each([
    ["the file's name without one", "export default class {}", "a.ts"],
    ["the identifier when no selector finds a value", "class A {}", "A"],
  ])("falls back to %s", (_, source, name) => {
    const { items } = find({ "src/a.ts": source }, [
      declarationType("ClassDeclaration", {
        name: {
          from: "declaration",
          prefix: undefined,
          selectors: ["Decorator > Literal"],
          trimSuffix: undefined,
        },
      }),
    ]);

    expect(items[0]?.name).toBe(name);
  });

  it("falls back to the file's name for a file at the root of no folder", () => {
    expect(
      find({ "a.ts": "" }, [
        changeType({
          name: {
            from: "folder",
            prefix: undefined,
            selectors: [],
            trimSuffix: undefined,
          },
        }),
      ]).items[0]?.name,
    ).toBe("a.ts");
  });

  it("reports a file that does not parse once, and goes on", () => {
    const search = find({ "a.ts": "class {", "b.ts": "class B {}" }, [
      declarationType("ClassDeclaration"),
      declarationType("FunctionDeclaration", { label: "function" }),
    ]);

    expect(listed(search)).toStrictEqual(["class B b.ts"]);
    expect(search.failures).toStrictEqual([
      {
        kind: "input",
        reason: expect.stringContaining("a.ts") as string,
        subject: "a.ts",
      },
    ]);
    expect(search.unreadTypes.map(({ label }) => label)).toStrictEqual([
      "class",
      "function",
    ]);
  });

  it("finds no declaration in a language without a tree", () => {
    expect(
      find({ "a.yaml": "a: 1" }, [
        declarationType("ClassDeclaration", { files: ["*.yaml"] }),
      ]),
    ).toStrictEqual({ failures: [], items: [], unreadTypes: [] });
  });

  it("neither follows a link nor reads it", () => {
    const search = find(
      { "real.txt": "class Real {}" },
      [declarationType("ClassDeclaration"), changeType()],
      { links: { "link.ts": "real.txt" } },
    );

    expect(search.failures).toStrictEqual([]);
    expect(listed(search)).toStrictEqual(["file link.ts link.ts"]);
  });

  it("finds the folder above a changed path the tree does not hold", () => {
    const search = find(
      { "src/thing/thing.ts": "class Thing {}" },
      [
        declarationType("ClassDeclaration", { extent: "folder" }),
        folderType("src/*"),
      ],
      { changed: ["src/thing/gone.ts"] },
    );
    const open = find(
      { "src/thing/thing.ts": "class Thing {}" },
      [declarationType("ClassDeclaration", { extent: "folder" })],
      { changed: ["src/thing/gone.ts"] },
    );

    expect(search.failures).toStrictEqual([]);
    expect(listed(search)).toStrictEqual(["skill thing src/thing"]);
    expect(listed(open)).toStrictEqual(["class Thing src/thing/thing.ts"]);
  });

  it("does not let ** enter a dot folder, which is named outright", () => {
    const files = { ".tools/a.ts": "" };

    expect(find(files, [changeType()]).items).toStrictEqual([]);
    expect(
      listed(find(files, [changeType({ files: [".tools/*.ts"] })])),
    ).toStrictEqual(["file a.ts .tools/a.ts"]);
  });

  describe("matchesAny", () => {
    it.each([
      ["one of them does", ["*.md", "src/*.ts"], true],
      ["none does", ["*.md"], false],
      ["there are none", [], false],
    ])("says whether a path matches any glob when %s", (_, globs, expected) => {
      expect(service.matchesAny(globs, "src/a.ts")).toBe(expected);
    });
  });

  describe("isCounted", () => {
    it.each([
      ["a file not ignored", "src/a.ts", false, true],
      ["an ignored file", "a.md", false, false],
      ["an ignored file of a type that counts those", "a.md", true, true],
    ])("says whether %s counts", (_, filePath, countsIgnored, expected) => {
      expect(service.isCounted(["*.md"], { countsIgnored }, filePath)).toBe(
        expected,
      );
    });
  });
});
