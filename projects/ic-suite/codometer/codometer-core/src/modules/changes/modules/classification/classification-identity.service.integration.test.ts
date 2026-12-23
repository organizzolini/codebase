import { describe, expect, it } from "vitest";

import {
  classify,
  moduleOf,
  resolverOf,
  rows,
} from "../../../../../testing/branch-scenario";

/** A `project.json` whose targets are its own. */
const manifestOf = (targets: string[]): string =>
  `{\n  "name": "api",\n${targets.map((target) => `  "${target}": "${target} it",`).join("\n")}\n  "end": true\n}\n`;

/** A module providing its own things. */
const providing = (things: string): string =>
  `@Module({\n  controllers: [],\n  exports: [${things}Service],\n  imports: [${things}ClientModule],\n  providers: [${things}Service, ${things}Repository],\n})\nexport class LoggerModule {}\n`;

/** An entity `User` with its own columns. */
const userWith = (columns: string[]): string =>
  `@Entity()\nexport class User {\n${columns.map((column) => `  ${column}: string = "${column} of a user";\n`).join("")}}\n`;

/** A resolver member of one query. */
const query = (name: string, body: string[]): string =>
  `  @Query()\n  ${name}() {\n${body.map((line) => `    ${line}\n`).join("")}  }\n`;

/** A resolver class holding the members. */
const resolver = (...members: string[]): string =>
  `export class Resolver {\n${members.join("\n")}}\n`;

const USERS = query("users", [
  "const found = this.users.all();",
  "const sorted = found.toSorted(byName);",
  "return sorted;",
]);
const INVOICES = query("invoices", [
  "const open = this.ledger.open();",
  "return open.map(toInvoice);",
]);
const TOTAL = query("total", ["return this.ledger.total();"]);

describe("classification of items that only look the same", () => {
  it("lists a deleted and a created project of one name", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: { "apps/a/api/project.json": manifestOf(["serve", "lint"]) },
      change: ({ remove, write }) => {
        remove("apps/a/api");
        write({ "apps/b/api/project.json": manifestOf(["mail", "sync"]) });
      },
    });

    expect(rows(result)).toStrictEqual([
      "created project api apps/b/api/project.json",
      "deleted project api apps/a/api/project.json",
    ]);
  });

  it.each([
    [
      "module logger",
      "src/logger/logger.module.ts",
      providing("Pino"),
      providing("Winston"),
    ],
    [
      "entity User",
      "src/user.entities.ts",
      userWith(["email", "password"]),
      userWith(["invoice", "balance"]),
    ],
  ])(
    "lists a deleted and a created %s in two projects",
    async (item, file, old, now) => {
      expect.hasAssertions();

      const result = await classify({
        before: {
          [`a/${file}`]: old,
          "a/project.json": "{}\n",
          "b/project.json": "{}\n",
        },
        change: ({ remove, write }) => {
          remove(`a/${file}`);
          write({ [`b/${file}`]: now });
        },
      });

      expect(rows(result)).toStrictEqual([
        `created ${item} b/${file}`,
        `deleted ${item} a/${file}`,
      ]);
    },
  );

  it.each([
    [
      "replaced by an unrelated one",
      INVOICES,
      [
        "created query invoices a.resolver.ts",
        "deleted query users a.resolver.ts",
      ],
    ],
    [
      "renamed",
      USERS.replace("users()", "everyUser()"),
      ["updated query everyUser a.resolver.ts"],
    ],
  ])("says a query was %s", async (_, now, expected) => {
    expect.hasAssertions();

    const result = await classify({
      before: { "a.resolver.ts": resolver(USERS) },
      change: ({ write }) => {
        write({ "a.resolver.ts": resolver(now) });
      },
    });

    expect(rows(result)).toStrictEqual(expected);
  });

  it("moves two queries swapped between files", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: {
        "a.resolver.ts": `const a = 1;\n${resolver(USERS)}`,
        "b.resolver.ts": `const b = 2;\n${resolver(INVOICES)}`,
      },
      change: ({ write }) => {
        write({
          "a.resolver.ts": `const a = 1;\n${resolver(INVOICES)}`,
          "b.resolver.ts": `const b = 2;\n${resolver(USERS)}`,
        });
      },
    });

    expect(rows(result)).toStrictEqual([
      "moved query invoices a.resolver.ts",
      "moved query users b.resolver.ts",
    ]);
    expect(result.uncovered).toStrictEqual([]);
  });

  it("moves one query and creates another in its old file", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: {
        "a.resolver.ts": `const a = 1;\n${resolver(USERS)}`,
        "b.resolver.ts": "const b = 2;\n",
      },
      change: ({ write }) => {
        write({
          "a.resolver.ts": `const a = 1;\n${resolver(TOTAL)}`,
          "b.resolver.ts": `const b = 2;\n${resolver(USERS)}`,
        });
      },
    });

    expect(rows(result)).toStrictEqual([
      "created query total a.resolver.ts",
      "moved query users b.resolver.ts",
    ]);
  });

  it("links a deleted skill to where it was, though its file lives on", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: { "skills/a/SKILL.md": "one\ntwo\nthree\n" },
      change: ({ move }) => {
        move("skills/a/SKILL.md", "notes/SKILL.txt");
      },
    });

    expect(rows(result)).toStrictEqual(["deleted skill a skills/a/SKILL.md"]);
  });

  it("moves a project that was also edited, leaving the edit uncovered", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: {
        "a/api/kept.yaml": "kept: true\n",
        "a/api/project.json": manifestOf(["serve", "lint"]),
        "a/api/values.yaml": "one: 1\ntwo: 2\nthree: 3\nfour: 4\n",
      },
      change: ({ move, write }) => {
        move("a/api", "b/api");
        write({ "b/api/values.yaml": "one: 1\ntwo: 2\nthree: 3\nfour: 5\n" });
      },
    });

    expect(rows(result)).toStrictEqual([
      "moved project api b/api/project.json",
    ]);
    expect(result.uncovered).toStrictEqual(["b/api/values.yaml"]);
  });

  it.each([
    ["moved", 'import { a } from "../shared/a";\n'],
    ["updated", 'import { b } from "./a";\n'],
  ])("calls a module %s for its import", async (change, imported) => {
    expect.hasAssertions();

    const result = await classify({
      before: {
        "a/a.module.ts": moduleOf("A"),
        "a/x.ts": 'import { a } from "./a";\nexport const x = 1;\n',
      },
      change: ({ write }) => {
        write({ "a/x.ts": `${imported}export const x = 1;\n` });
      },
    });

    expect(rows(result)).toStrictEqual([`${change} module a a/x.ts`]);
    expect(result.uncovered).toStrictEqual([]);
  });

  it("deletes the one of two same-named queries that went", async () => {
    expect.hasAssertions();

    const first = `export class A {\n${query("find", ["return this.a.find();"])}}\n`;
    const second = `export class B {\n${query("find", ["return this.b.find();"])}}\n`;
    const result = await classify({
      before: { "a.resolver.ts": `const x = 1;\n${first}${second}` },
      change: ({ write }) => {
        write({
          "a.resolver.ts": `const x = 1;\nexport class A {}\n${second}`,
        });
      },
    });

    expect(rows(result)).toStrictEqual(["deleted query find a.resolver.ts"]);
  });

  it("does not drop a file renamed onto the ignore list", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: { "q/helper.ts": resolverOf(["one"]).replaceAll("@Query()", "") },
      change: ({ move }) => {
        move("q/helper.ts", "q/helper.test.ts");
      },
    });

    expect(result.uncovered).toStrictEqual(["q/helper.test.ts"]);
  });

  it("counts and orders the lines each edited query differs by", async () => {
    expect.hasAssertions();

    const lines = ["a();", "b();", "c();", "d();", "e();", "f();"];
    const source = (first: string[], second: string[]): string =>
      resolver(query("first", first), query("second", second));
    const result = await classify({
      before: { "a.resolver.ts": source(lines, lines) },
      change: ({ write }) => {
        write({
          "a.resolver.ts": source(
            ["z();", ...lines.slice(1)],
            ["v();", "w();", "x();", "y();", "z();", "f();"],
          ),
        });
      },
    });

    expect(result.items.map(({ edits, name }) => [name, edits])).toStrictEqual([
      ["second", 10],
      ["first", 2],
    ]);
  });
});
