import { symlinkSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  classify,
  moduleOf,
  resolverOf,
  rows,
  TYPES,
} from "../../../../../testing/branch-scenario";

const SERVICE = `import { a } from "./a";\n\nexport const one = a;\nexport const two = 2;\nexport const three = 3;\nexport const four = 4;\n`;

const SHOP = {
  "shop/project.json": "{}",
  "shop/src/orders/orders.module.ts": moduleOf("OrdersModule"),
  "shop/src/orders/orders.resolver.ts": resolverOf(["order", "orders"]),
  "shop/src/orders/orders.service.ts": SERVICE,
};

const entity = (name: string, size = 1): string =>
  `@Entity()\nexport class ${name} {\n  size = ${size};\n}\n`;

describe("classification of a real branch", () => {
  it("lists one row for one of five entities in a file edited", async () => {
    expect.hasAssertions();

    const names = ["A", "B", "C", "D", "E"];
    const source = (edited?: string): string =>
      names.map((name) => entity(name, name === edited ? 2 : 1)).join("\n");
    const result = await classify({
      before: { "store/a.entities.ts": source() },
      change: ({ write }) => {
        write({ "store/a.entities.ts": source("C") });
      },
    });

    expect(result).toStrictEqual({
      failures: [],
      items: [
        {
          change: "updated",
          edits: 2,
          name: "C",
          path: "store/a.entities.ts",
          project: "codebase",
          type: "entity",
        },
      ],
      unlisted: [],
      unreadTypes: [],
    });
  });

  it("does not call a declaration edited when lines above only shift it", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: { "store/a.entities.ts": entity("A") },
      change: ({ write }) => {
        write({ "store/a.entities.ts": `const x = 1;\n\n${entity("A")}` });
      },
    });

    expect(result.items).toStrictEqual([]);
    expect(result.unlisted).toStrictEqual(["store/a.entities.ts"]);
  });

  it("calls an item updated when only its decorator is edited", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: { "store/a.entities.ts": entity("A") },
      change: ({ write }) => {
        write({
          "store/a.entities.ts": entity("A").replace("()", "({ name: 'a' })"),
        });
      },
    });

    expect(rows(result)).toStrictEqual([
      "updated entity A store/a.entities.ts",
    ]);
  });

  it("lists an edited query and not its module", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: SHOP,
      change: ({ write }) => {
        write({
          "shop/src/orders/orders.resolver.ts": resolverOf([
            "order",
            "orders",
          ]).replace('return "order";', 'return "one";'),
        });
      },
    });

    expect(rows(result)).toStrictEqual([
      "updated query order shop/src/orders/orders.resolver.ts",
    ]);
    expect(result.unlisted).toStrictEqual([]);
  });

  it("lists a query added with its import, and its module", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: SHOP,
      change: ({ write }) => {
        write({
          "shop/src/orders/orders.resolver.ts": resolverOf(
            ["order", "orders", "total"],
            'import { Total } from "./total";\n',
          ),
        });
      },
    });

    expect(rows(result)).toStrictEqual([
      "created query total shop/src/orders/orders.resolver.ts",
      "updated module orders shop/src/orders/orders.resolver.ts",
    ]);
  });

  it("leaves the module alone when a query is only added", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: SHOP,
      change: ({ write }) => {
        write({
          "shop/src/orders/orders.resolver.ts": resolverOf([
            "order",
            "orders",
            "total",
          ]),
        });
      },
    });

    expect(rows(result)).toStrictEqual([
      "created query total shop/src/orders/orders.resolver.ts",
    ]);
  });

  it.each([
    [
      "all moved",
      "3",
      ["moved query order", "moved query orders", "moved module orders"],
    ],
    [
      "one updated",
      "33",
      ["updated module orders", "moved query order", "moved query orders"],
    ],
  ])("reads a moved folder as %s", async (_, three, expected) => {
    expect.hasAssertions();

    const result = await classify({
      before: SHOP,
      change: ({ move, write }) => {
        move("shop/src/orders", "shop/src/moved/orders");
        write({
          "shop/src/moved/orders/orders.service.ts": SERVICE.replace(
            '"./a"',
            '"../a"',
          ).replace("= 3", `= ${three}`),
        });
      },
    });

    expect(
      rows(result).map((row) => row.slice(0, row.lastIndexOf(" "))),
    ).toStrictEqual(expected);
    expect(result.unlisted).toStrictEqual([]);
  });

  it("reads a rewritten import that git calls a new file as moved", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: {
        "a/orders/index.ts": 'import { x } from "./somewhere/far";\nx();\n',
        "a/orders/orders.module.ts": moduleOf("OrdersModule"),
      },
      change: ({ move, write }) => {
        move("a/orders", "b/orders");
        write({
          "b/orders/index.ts":
            'import { x } from "../../an/entirely/different/place";\nx();\n',
        });
      },
    });

    expect(rows(result)).toStrictEqual([
      "moved module orders b/orders/orders.module.ts",
    ]);
  });

  it.each([
    [
      "that never lists updates",
      ["created", "deleted", "moved"],
      [],
      ["shop/index.ts"],
    ],
    [
      "that lists updates",
      ["created", "updated", "deleted", "moved"],
      ["moved project shop shop/index.ts"],
      [],
    ],
  ] as const)(
    "reads an edit of imports alone, for a type %s",
    async (_, changes, listed, others) => {
      expect.hasAssertions();

      const result = await classify({
        before: {
          "shop/index.ts": 'import { x } from "./old";\nx();\n',
          "shop/project.json": "{}",
        },
        change: ({ write }) => {
          write({ "shop/index.ts": 'import { x } from "./new";\nx();\n' });
        },
        types: TYPES.filter(({ label }) => label === "project").map((type) => ({
          ...type,
          changes: [...changes],
        })),
      });

      expect(rows(result)).toStrictEqual(listed);
      expect(result.unlisted).toStrictEqual(others);
    },
  );

  it("still moves a project whose imports were rewritten, without updates listed", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: {
        "shop/a.ts": "export const a = 1;\n",
        "shop/index.ts": 'import { x } from "./old";\nx();\n',
        "shop/project.json": "{}\n",
      },
      change: ({ move, write }) => {
        move("shop", "store");
        write({ "store/index.ts": 'import { x } from "./new";\nx();\n' });
      },
    });

    expect(rows(result)).toStrictEqual([
      "moved project store store/project.json",
    ]);
    expect(result.unlisted).toStrictEqual([]);
  });

  it("says nothing of a module whose tests or README alone changed", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: { ...SHOP, "shop/src/orders/README.md": "a\n" },
      change: ({ write }) => {
        write({
          "shop/src/orders/orders.service.test.ts": "test();\n",
          "shop/src/orders/README.md": "b\n",
        });
      },
    });

    expect(result).toStrictEqual({
      failures: [],
      items: [],
      unlisted: [],
      unreadTypes: [],
    });
  });

  it.each([
    [
      "gains",
      { "shop/src/orders/order.types.ts": "export const dto = 1;\n" },
      [],
      "order.types.ts",
    ],
    ["loses", {}, ["shop/src/orders/orders.service.ts"], "orders.service.ts"],
  ])(
    "calls a module that only %s a file updated",
    async (_, written, removed, file) => {
      expect.hasAssertions();

      const result = await classify({
        before: SHOP,
        change: ({ remove, write }) => {
          write(written);

          for (const file of removed) {
            remove(file);
          }
        },
      });

      expect(rows(result)).toStrictEqual([
        `updated module orders shop/src/orders/${file}`,
      ]);
    },
  );

  it("updates a migration for its up script, by the longest stem", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: {
        "store/migrations/1-migration-up-migration.sql": "select 1;\n",
        "store/migrations/1-migration-up-migration.ts": "class Longer {}\n",
        "store/migrations/1-migration.ts": "class One {}\n",
      },
      change: ({ write }) => {
        write({
          "store/migrations/1-migration-up-migration.sql": "select 2;\n",
        });
      },
    });

    expect(rows(result)).toStrictEqual([
      "updated migration 1-migration-up-migration.ts store/migrations/1-migration-up-migration.sql",
    ]);
  });

  it("creates a new project and leaves none of its files unlisted", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: {},
      change: ({ write }) => {
        write({
          "shop/configuration/values.yaml": "a: 1\n",
          "shop/project.json": "{}",
          "shop/src/main.ts": "boot();\n",
        });
      },
    });

    expect(rows(result)).toStrictEqual([
      "created project shop shop/project.json",
    ]);
    expect(result.unlisted).toStrictEqual([]);
  });

  it("drops a change the type does not list, leaving its files unlisted", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: { "shop/project.json": "{}", "shop/values.yaml": "a: 1\n" },
      change: ({ write }) => {
        write({ "shop/values.yaml": "a: 2\n" });
      },
    });

    expect(result).toStrictEqual({
      failures: [],
      items: [],
      unlisted: ["shop/values.yaml"],
      unreadTypes: [],
    });
  });

  it.each([
    [
      "renamed",
      resolverOf(["order", "orders"]).replace("  orders()", "  everyOrder()"),
      "updated query everyOrder shop/src/orders/orders.resolver.ts",
    ],
    [
      "removed",
      resolverOf(["order"]),
      "deleted query orders shop/src/orders/orders.resolver.ts",
    ],
  ])("pairs a query %s in its file", async (_, source, row) => {
    expect.hasAssertions();

    const result = await classify({
      before: SHOP,
      change: ({ write }) => {
        write({ "shop/src/orders/orders.resolver.ts": source });
      },
    });

    expect(rows(result)).toStrictEqual([row]);
  });

  it("moves a declaration that changed files, without creating it", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: {
        "store/a.entities.ts": `${entity("A")}\n${entity("B")}`,
        "store/b.entities.ts": "const x = 1;\n",
      },
      change: ({ write }) => {
        write({
          "store/a.entities.ts": entity("A"),
          "store/b.entities.ts": `const x = 1;\n\n${entity("B")}`,
        });
      },
    });

    expect(rows(result)).toStrictEqual(["moved entity B store/b.entities.ts"]);
    expect(result.unlisted).toStrictEqual([]);
  });

  it("does not pair names two items share", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: {
        "a/a.entities.ts": entity("X"),
        "b/b.entities.ts": entity("X", 2),
      },
      change: ({ remove, write }) => {
        remove("a/a.entities.ts");
        remove("b/b.entities.ts");
        write({
          "c/c.entities.ts": `export const unrelated = [\n  1,\n  2,\n  3,\n  4,\n  5,\n  6,\n  7,\n];\n${entity("X", 3)}`,
        });
      },
    });

    expect(rows(result)).toStrictEqual([
      "created entity X c/c.entities.ts",
      "deleted entity X a/a.entities.ts",
      "deleted entity X b/b.entities.ts",
    ]);
  });

  it("moves a renamed skill, and updates one whose own documentation changed", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: {
        "skills/kept/SKILL.md": "one\n",
        "skills/old/SKILL.md": "one\ntwo\n",
      },
      change: ({ move, write }) => {
        move("skills/old", "skills/new");
        write({ "skills/kept/SKILL.md": "two\n" });
      },
    });

    expect(rows(result)).toStrictEqual([
      "updated skill kept skills/kept/SKILL.md",
      "moved skill new skills/new/SKILL.md",
    ]);
  });

  it("gives a shared file to both modules of a folder, a declaring file to one", async () => {
    expect.hasAssertions();

    const before = {
      "a/one.module.ts": moduleOf("One"),
      "a/shared.ts": "export const x = 1;\n",
      "a/two.module.ts": moduleOf("Two"),
    };
    const shared = await classify({
      before,
      change: ({ write }) => {
        write({ "a/shared.ts": "export const x = 2;\n" });
      },
    });
    const declaring = await classify({
      before,
      change: ({ write }) => {
        write({ "a/one.module.ts": `const y = 1;\n${moduleOf("One")}` });
      },
    });

    expect(rows(shared)).toStrictEqual([
      "updated module one a/shared.ts",
      "updated module two a/shared.ts",
    ]);
    expect(rows(declaring)).toStrictEqual([
      "updated module one a/one.module.ts",
    ]);
  });

  it("does not update an outer module for an inner one", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: {
        "a/inner/inner.module.ts": moduleOf("Inner"),
        "a/inner/x.ts": "export const x = 1;\n",
        "a/outer.module.ts": moduleOf("Outer"),
      },
      change: ({ write }) => {
        write({ "a/inner/x.ts": "export const x = 2;\n" });
      },
    });

    expect(rows(result)).toStrictEqual(["updated module inner a/inner/x.ts"]);
  });

  it("does not call one deleted manifest and one new one an update", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: { "a/package.json": '{ "name": "a" }\n' },
      change: ({ remove, write }) => {
        remove("a/package.json");
        write({
          "b/package.json":
            '{\n  "name": "b",\n  "private": true,\n  "type": "module"\n}\n',
        });
      },
    });

    expect(rows(result)).toStrictEqual([
      "created manifest package.json b/package.json",
      "deleted manifest package.json a/package.json",
    ]);
  });

  it("links the item's own file, else the most edited one", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: SHOP,
      change: ({ write }) => {
        write({
          "shop/src/orders/a.yaml": "a\n",
          "shop/src/orders/b.yaml": "a\nb\nc\n",
        });
      },
    });

    expect(
      result.items.map(({ edits, path: link }) => [edits, link]),
    ).toStrictEqual([[4, "shop/src/orders/b.yaml"]]);
  });

  it("links a deleted item to where it was", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: SHOP,
      change: ({ remove }) => {
        remove("shop/src/orders");
      },
    });

    expect(rows(result)).toStrictEqual([
      "deleted query order shop/src/orders/orders.resolver.ts",
      "deleted query orders shop/src/orders/orders.resolver.ts",
      "deleted module orders shop/src/orders/orders.module.ts",
    ]);
    expect(result.unlisted).toStrictEqual([]);
  });

  it("sorts by change, type, most edits, then name", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: { "z/package.json": "{}\n" },
      change: ({ write }) => {
        write({
          "a/package.json": "{}\n",
          "b/package.json": "{}\n",
          "c/package.json": "{\n}\n",
          "skills/s/SKILL.md": "x\n",
          "z/package.json": "{ }\n",
        });
      },
    });

    expect(rows(result)).toStrictEqual([
      "created skill s skills/s/SKILL.md",
      "created manifest package.json c/package.json",
      "created manifest package.json a/package.json",
      "created manifest package.json b/package.json",
      "updated manifest package.json z/package.json",
    ]);
  });

  it("reports nothing created or deleted when a side does not parse", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: {
        "a/one.module.ts": moduleOf("One"),
        "a/orders.resolver.ts": resolverOf(["order"]),
      },
      change: ({ write }) => {
        write({
          "a/one.module.ts": "class {",
          "a/orders.resolver.ts": `${resolverOf(["order"])}class {`,
        });
      },
    });

    expect(
      result.failures.map(({ subject }) => subject).toSorted(),
    ).toStrictEqual(["a/one.module.ts", "a/orders.resolver.ts"]);
    expect(result.items).toStrictEqual([]);
    expect(result.unlisted).toStrictEqual([]);
  });

  it("sets a renamed file aside under both names", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: { "a/orders.resolver.ts": `${resolverOf(["order"])}class {` },
      change: ({ move, write }) => {
        move("a/orders.resolver.ts", "b/orders.resolver.ts");
        write({ "b/orders.resolver.ts": resolverOf(["order"]) });
      },
    });

    expect(result.failures.map(({ subject }) => subject)).toStrictEqual([
      "b/orders.resolver.ts",
    ]);
    expect(result.items).toStrictEqual([]);
    expect(result.unreadTypes).toContain("query");
    expect(result.unlisted).toStrictEqual([]);
  });

  it("names the type of a file it could read only on one side", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: { "a/one.ts": `${moduleOf("One")}class {` },
      change: ({ move, write }) => {
        move("a/one.ts", "a/one.module.ts");
        write({ "a/one.module.ts": moduleOf("One") });
      },
    });

    expect(result.items).toStrictEqual([]);
    expect(result.unreadTypes).toContain("module");
  });

  it("does not give an outer module the files of one that cannot be read", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: {
        "a/inner/inner.module.ts": moduleOf("Inner"),
        "a/inner/x.ts": "export const x = 1;\n",
        "a/outer.module.ts": moduleOf("Outer"),
      },
      change: ({ write }) => {
        write({
          "a/inner/inner.module.ts": "class {",
          "a/inner/x.ts": "export const x = 2;\n",
        });
      },
    });

    expect(result.items).toStrictEqual([]);
    expect(result.unlisted).toStrictEqual(["a/inner/x.ts"]);
  });

  it("still lists a file that does not parse under a type needing no tree", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: { "store/migrations/1-migration.ts": "class A {}\n" },
      change: ({ write }) => {
        write({ "store/migrations/1-migration.ts": "class {" });
      },
      types: TYPES,
    });

    expect(rows(result)).toStrictEqual([
      "updated migration 1-migration.ts store/migrations/1-migration.ts",
    ]);
    expect(result.failures).toHaveLength(1);
  });

  it("compares binary files, links and submodules without parsing or following", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: { "a/one.module.ts": moduleOf("One"), "secret.txt": "s\n" },
      change: ({ git, root, write }) => {
        write({ "b/two.module.ts": moduleOf("Two") });
        write({ "b/image.png": Buffer.from([0, 1, 2]) });
        symlinkSync("../secret.txt", path.join(root, "a", "link.ts"));
        git("init", "c/vendor");
        git("-C", "c/vendor", "config", "user.name", "Test");
        git("-C", "c/vendor", "config", "user.email", "test@example.com");
        git("-C", "c/vendor", "config", "commit.gpgsign", "false");
        git("-C", "c/vendor", "commit", "--allow-empty", "--message", "x");
      },
    });

    expect(result.failures).toStrictEqual([]);
    expect(rows(result)).toStrictEqual([
      "created module two b/two.module.ts",
      "updated module one a/link.ts",
    ]);
    expect(result.unlisted).toStrictEqual(["c/vendor"]);
  });
});
