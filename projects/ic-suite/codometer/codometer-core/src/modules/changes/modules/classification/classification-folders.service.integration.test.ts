import { describe, expect, it } from "vitest";

import {
  classify,
  moduleOf,
  rows,
  TYPES,
} from "../../../../../testing/branch-scenario";

/** Lines no other file of a test shares. */
const body = (topic: string): string =>
  Array.from(
    { length: 8 },
    (_, index) => `export const ${topic}${index} = "${topic} ${index}";\n`,
  ).join("");

/** A resolver class with one query of its own. */
const resolver = (name: string, lines: string[]): string =>
  `export const ${name}Marker = "${name}";\nexport class ${name} {\n  @Query()\n  ancestors() {\n${lines.map((line) => `    ${line}\n`).join("")}  }\n}\n`;

/** A module rewritten beyond recognition. */
const rewritten =
  "@Module({\n  controllers: [],\n  exports: [],\n  imports: [],\n  providers: [],\n})\nexport class Calendar {}\n";

describe("classification of what moved with its folder", () => {
  it("updates a method moved within its project and rewritten", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: {
        "a/project.json": "{}\n",
        "a/text.resolver.ts":
          body("text") +
          resolver("Text", [
            "return this.repository.findEveryAncestorOfTheText(this.identifier);",
          ]),
      },
      change: ({ remove, write }) => {
        remove("a/text.resolver.ts");
        write({
          "a/tree.resolver.ts":
            body("navigation") +
            resolver("Text", [
              "const found = this.tree.walk();",
              "return found.toReversed();",
            ]),
        });
      },
    });

    expect(rows(result)).toStrictEqual([
      "updated query ancestors a/tree.resolver.ts",
    ]);
  });

  it("updates a module whose folder moved and module file was rewritten", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: {
        "s/calendar/calendar.module.ts": moduleOf("Calendar") + body("old"),
        "s/calendar/dates.ts": body("dates"),
        "s/calendar/events.ts": body("events"),
        "s/calendar/names.ts": body("names"),
      },
      change: ({ move, remove, write }) => {
        move("s/calendar/dates.ts", "s/e/calendar/days.ts");
        move("s/calendar/events.ts", "s/e/calendar/entries.ts");
        move("s/calendar/names.ts", "s/e/calendar/titles.ts");
        remove("s/calendar/calendar.module.ts");
        write({ "s/e/calendar/calendar.module.ts": rewritten });
      },
    });

    expect(rows(result)).toStrictEqual([
      "updated module calendar s/e/calendar/calendar.module.ts",
    ]);
  });

  it("deletes and creates like modules of two projects", async () => {
    expect.hasAssertions();

    const module = moduleOf("LoggerModule");
    const result = await classify({
      before: {
        "a/logger/logger.module.ts": module,
        "a/logger/logger.service.ts": body("pino"),
        "a/project.json": "{}\n",
        "b/project.json": "{}\n",
      },
      change: ({ remove, write }) => {
        remove("a/logger");
        write({
          "b/logger/logger.module.ts": module,
          "b/logger/logger.service.ts": body("winston"),
        });
      },
    });

    expect(rows(result)).toStrictEqual([
      "created module logger b/logger/logger.module.ts",
      "deleted module logger a/logger/logger.module.ts",
    ]);
  });

  it("follows a module folder renamed along with its files", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: {
        "foo/foo.constants.ts": body("constants"),
        "foo/foo.module.ts": moduleOf("Foo"),
        "foo/foo.service.ts": body("service"),
      },
      change: ({ move, remove, write }) => {
        move("foo/foo.constants.ts", "bar/bar.constants.ts");
        move("foo/foo.service.ts", "bar/bar.service.ts");
        remove("foo/foo.module.ts");
        write({ "bar/bar.module.ts": moduleOf("Bar") });
      },
    });

    expect(result.items).toHaveLength(1);
    expect(rows(result)[0]).toContain("module bar bar/bar.module.ts");
  });

  it.each([
    ["moved", 'import { A } from "./a";', 'import type { A } from "./a";'],
    ["moved", 'import { A } from "./a";', 'import { type A } from "./a";'],
    ["updated", 'import "reflect-metadata";', 'import "./polyfill-fetch";'],
    ["moved", 'import "./a/setup";', 'import "../b/setup";'],
  ])("calls a module %s when %s becomes %s", async (change, old, now) => {
    expect.hasAssertions();

    const result = await classify({
      before: {
        "a/a.module.ts": moduleOf("A"),
        "a/x.ts": `${old}\nexport const x = 1;\n`,
      },
      change: ({ write }) => {
        write({ "a/x.ts": `${now}\nexport const x = 1;\n` });
      },
    });

    expect(rows(result)).toStrictEqual([`${change} module a a/x.ts`]);
  });

  it("does not give an outer module the one moved out of it", async () => {
    expect.hasAssertions();

    const inner = ["one", "two", "three", "four"];
    const result = await classify({
      before: {
        "s/outer/outer.module.ts": moduleOf("Outer") + body("outer"),
        ...Object.fromEntries(
          inner.map((file) => [`s/outer/within/${file}.ts`, body(file)]),
        ),
        "s/outer/within/inner.module.ts": moduleOf("Inner") + body("inner"),
      },
      change: ({ move }) => {
        move("s/outer/within", "s/inner");
        move("s/outer/outer.module.ts", "s/holder/outer/outer.module.ts");
      },
    });

    expect(rows(result)).toStrictEqual([
      "moved module inner s/inner/inner.module.ts",
      "moved module outer s/holder/outer/outer.module.ts",
    ]);
  });

  it("does not give a new module the folder of one deleted beside another", async () => {
    expect.hasAssertions();

    const files = ["one", "two", "three", "four"];
    const result = await classify({
      before: {
        "s/back/back.module.ts": moduleOf("Back") + body("back"),
        "s/back/mount.module.ts": moduleOf("Mount") + body("mount"),
        ...Object.fromEntries(
          files.map((file) => [`s/back/${file}.ts`, body(file)]),
        ),
      },
      change: ({ git, move, write }) => {
        git("rm", "--quiet", "s/back/mount.module.ts");
        move("s/back", "s/frame/back");
        write({ "s/frame/frame.module.ts": moduleOf("Frame") + body("frame") });
      },
    });

    expect(rows(result)).toStrictEqual([
      "created module frame s/frame/frame.module.ts",
      "deleted module mount s/back/mount.module.ts",
      "moved module back s/frame/back/back.module.ts",
    ]);
  });

  it("gives a renamed folder to the module of its name before an outer one", async () => {
    expect.hasAssertions();

    const files = ["one", "two", "three", "four"];
    const result = await classify({
      before: {
        "s/a/outer.module.ts": moduleOf("Outer") + body("outer"),
        ...Object.fromEntries(
          files.map((file) => [`s/a/within/${file}.ts`, body(file)]),
        ),
        "s/a/within/inner.module.ts": moduleOf("Inner") + body("inner"),
      },
      change: ({ git, move, write }) => {
        move("s/a/within", "s/inner");
        git("rm", "--force", "s/a/outer.module.ts", "s/inner/inner.module.ts");
        write({ "s/inner/inner.module.ts": rewritten });
      },
    });

    expect(rows(result)).toStrictEqual([
      "updated module inner s/inner/inner.module.ts",
      "deleted module outer s/a/outer.module.ts",
    ]);
  });

  it.each([
    ["to", "src/a/", ""],
    ["from", "", "src/a/"],
  ])("follows a module moved %s the repository root", async (_, from, to) => {
    expect.hasAssertions();

    const files = ["one", "two", "three"];
    const result = await classify({
      before: {
        [`${from}a.module.ts`]: moduleOf("A") + body("old"),
        ...Object.fromEntries(
          files.map((file) => [`${from}${file}.ts`, body(file)]),
        ),
      },
      change: ({ git, move, write }) => {
        for (const file of files) {
          move(`${from}${file}.ts`, `${to}${file}.ts`);
        }

        git("rm", "--quiet", `${from}a.module.ts`);
        write({ [`${to}a.module.ts`]: rewritten });
      },
    });

    expect(rows(result)).toStrictEqual([`updated module a ${to}a.module.ts`]);
  });

  it("pairs a moved component that lost a wrapper and was indented again", async () => {
    expect.hasAssertions();

    const items = Array.from(
      { length: 8 },
      (_, index) => `<Item key="${index}" value={values[${index}]} />`,
    );
    const component = (lines: string[]): string =>
      `export function Card({ values }) {\n  return (\n${lines.map((line) => `${line}\n`).join("")}  );\n}\n`;
    const result = await classify({
      before: {
        "web/old/card/card.tsx": component([
          "    <Wrapper>",
          "      <List>",
          ...items.map((item) => `        ${item}`),
          "      </List>",
          "    </Wrapper>",
        ]),
        "web/project.json": "{}\n",
      },
      change: ({ remove, write }) => {
        remove("web/old/card/card.tsx");
        write({
          "web/new/card/card.tsx": component([
            "    <List>",
            ...items.map((item) => `      ${item}`),
            "    </List>",
          ]),
        });
      },
      types: TYPES.filter(({ label }) => label === "module").map((type) => ({
        ...type,
        files: ["**/*.tsx"],
        label: "component",
        name: { ...type.name, from: "declaration" as const },
        selector: "FunctionDeclaration",
      })),
    });

    expect(rows(result)).toStrictEqual([
      "updated component Card web/new/card/card.tsx",
    ]);
  });

  // Accepted: two pages of one name still pair on what their tags alone share.
  it("still pairs two pages of one name whose tags are most of them", async () => {
    expect.hasAssertions();

    const page = (lines: string[]): string =>
      `export function Page() {\n  return (\n${lines.join("\n")}\n  );\n}\n`;
    const result = await classify({
      before: {
        "a/page.tsx": page([
          "<main>",
          "<div>",
          "<div>",
          "<div>",
          "<p>No orders</p>",
          "</div>",
          "</div>",
          "</div>",
          "</main>",
        ]),
        "a/project.json": "{}\n",
        "b/project.json": "{}\n",
      },
      change: ({ remove, write }) => {
        remove("a/page.tsx");
        write({
          "b/page.tsx": page([
            "<div>",
            "<div>",
            "<b>{total}</b>",
            "</div>",
            "</div>",
          ]),
        });
      },
      types: TYPES.filter(({ label }) => label === "manifest").map((type) => ({
        ...type,
        files: ["**/page.tsx"],
        label: "page",
      })),
    });

    expect(rows(result)).toStrictEqual(["updated page page.tsx b/page.tsx"]);
  });

  it("pairs a component moved to another project beside its rewritten test", async () => {
    expect.hasAssertions();

    // Long enough that git still reads it as the same file after one edit.
    const component = `export function LevelStatus({ level }) {\n  const name = level.name;\n  const count = level.works.length;\n  const label = name + " holds " + count + " works";\n\n  return <span title={label}>{name}</span>;\n}\n`;
    const result = await classify({
      before: {
        "shared/project.json": "{}\n",
        "web/level-status/level-status.test.ts": body("old"),
        "web/level-status/level-status.tsx": component,
        "web/project.json": "{}\n",
      },
      change: ({ move, remove, write }) => {
        move(
          "web/level-status/level-status.tsx",
          "shared/level-status/level-status.tsx",
        );
        remove("web/level-status/level-status.test.ts");
        write({
          "shared/level-status/level-status.test.ts": body("new"),
          "shared/level-status/level-status.tsx": component.replace(
            "<span ",
            "<span role='status' ",
          ),
        });
      },
      types: TYPES.filter(({ label }) => label === "module").map((type) => ({
        ...type,
        files: ["**/*.tsx"],
        label: "component",
        name: { ...type.name, from: "declaration" as const },
        selector: "FunctionDeclaration",
      })),
    });

    expect(rows(result)).toStrictEqual([
      "updated component LevelStatus shared/level-status/level-status.tsx",
    ]);
  });

  it("pairs nothing by ignored files renamed into another item's folder", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: {
        "s/a/a.module.ts": moduleOf("A"),
        "s/a/one.test.ts": body("one"),
        "s/a/two.test.ts": body("two"),
      },
      change: ({ git, move, write }) => {
        move("s/a/one.test.ts", "s/b/one.test.ts");
        move("s/a/two.test.ts", "s/b/two.test.ts");
        git("rm", "--quiet", "s/a/a.module.ts");
        write({ "s/b/b.module.ts": rewritten });
      },
    });

    expect(rows(result)).toStrictEqual([
      "created module b s/b/b.module.ts",
      "deleted module a s/a/a.module.ts",
    ]);
  });

  it("pairs a module with the folder of its name holding half its files", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: {
        "s/calendar/calendar.module.ts": moduleOf("Calendar") + body("old"),
        "s/calendar/dates.ts": body("dates"),
      },
      change: ({ move, remove, write }) => {
        move("s/calendar/dates.ts", "s/e/calendar/dates.ts");
        remove("s/calendar/calendar.module.ts");
        write({ "s/e/calendar/calendar.module.ts": rewritten });
      },
    });

    expect(rows(result)).toStrictEqual([
      "updated module calendar s/e/calendar/calendar.module.ts",
    ]);
  });

  it("does not give a module half a folder under another name", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: {
        "s/calendar/calendar.module.ts": moduleOf("Calendar") + body("old"),
        "s/calendar/dates.ts": body("dates"),
      },
      change: ({ move, remove, write }) => {
        move("s/calendar/dates.ts", "s/e/names/dates.ts");
        remove("s/calendar/calendar.module.ts");
        write({ "s/e/names/names.module.ts": rewritten });
      },
    });

    expect(rows(result)).toStrictEqual([
      "created module names s/e/names/names.module.ts",
      "deleted module calendar s/calendar/calendar.module.ts",
    ]);
  });

  it.each([
    ["two other names", "bar", "baz"],
    ["its own name twice", "a/foo", "b/foo"],
  ])(
    "claims a folder split in half for neither of %s",
    async (_, first, second) => {
      expect.hasAssertions();

      const name = (folder: string): string => folder.split("/").at(-1) ?? "";
      const moduleFile = (folder: string): string =>
        `s/${folder}/${name(folder)}.module.ts`;
      const result = await classify({
        before: {
          "s/foo/dates.ts": body("dates"),
          "s/foo/events.ts": body("events"),
          "s/foo/foo.module.ts": moduleOf("Foo") + body("old"),
          "s/foo/names.ts": body("names"),
        },
        change: ({ move, remove, write }) => {
          // Two of the four go each way, the module file among them.
          move("s/foo/dates.ts", `s/${first}/days.ts`);
          move("s/foo/events.ts", `s/${first}/entries.ts`);
          move("s/foo/names.ts", `s/${second}/titles.ts`);
          move("s/foo/foo.module.ts", `s/${second}/old.ts`);
          write({
            [moduleFile(first)]: rewritten,
            [moduleFile(second)]: moduleOf("Other"),
          });
          remove("s/foo");
        },
      });

      expect(rows(result).toSorted()).toStrictEqual(
        [
          `created module ${name(first)} ${moduleFile(first)}`,
          `created module ${name(second)} ${moduleFile(second)}`,
          "deleted module foo s/foo/foo.module.ts",
        ].toSorted(),
      );
    },
  );

  it.each([
    ["half", ["dates"], "a", "b"],
    ["half", ["dates"], "b", "a"],
    ["two thirds", ["dates", "events"], "a", "b"],
    ["two thirds", ["dates", "events"], "b", "a"],
  ])(
    "gives a folder to the module all of which moved there over %s of s/%s",
    async (_, files, part, whole) => {
      expect.hasAssertions();

      const result = await classify({
        before: {
          [`s/${part}/foo/foo.module.ts`]: moduleOf("Foo") + body("part"),
          ...Object.fromEntries(
            files.map((file) => [`s/${part}/foo/${file}.ts`, body(file)]),
          ),
          [`s/${whole}/foo/foo.module.ts`]: moduleOf("Foo") + body("whole"),
          [`s/${whole}/foo/names.ts`]: body("names"),
        },
        change: ({ move, remove }) => {
          for (const file of files) {
            move(`s/${part}/foo/${file}.ts`, `s/c/foo/${file}.ts`);
          }

          move(`s/${whole}/foo/foo.module.ts`, "s/c/foo/foo.module.ts");
          move(`s/${whole}/foo/names.ts`, "s/c/foo/names.ts");
          remove(`s/${part}/foo`);
        },
      });

      expect(rows(result).toSorted()).toStrictEqual([
        `deleted module foo s/${part}/foo/foo.module.ts`,
        "updated module foo s/c/foo/foo.module.ts",
      ]);
    },
  );

  it.each([
    ["a", "b"],
    ["b", "a"],
  ])(
    "gives a folder to s/%s, most of it, over all of the smaller s/%s",
    async (big, small) => {
      expect.hasAssertions();

      const files = ["dates", "events", "names", "titles"];
      const result = await classify({
        before: {
          [`s/${big}/${big}.module.ts`]: moduleOf("Big") + body("big"),
          ...Object.fromEntries(
            files.map((file) => [`s/${big}/${file}.ts`, body(file)]),
          ),
          [`s/${small}/${small}.module.ts`]: moduleOf("Small") + body("small"),
        },
        change: ({ move, remove, write }) => {
          for (const file of files) {
            move(`s/${big}/${file}.ts`, `s/new/${file}.ts`);
          }

          move(`s/${small}/${small}.module.ts`, "s/new/references/one.ts");
          remove(`s/${big}`);
          write({ "s/new/new.module.ts": rewritten });
        },
      });

      expect(rows(result).toSorted()).toStrictEqual([
        `deleted module ${small} s/${small}/${small}.module.ts`,
        "updated module new s/new/new.module.ts",
      ]);
    },
  );

  it("gives a folder to neither of two modules with equal claims", async () => {
    expect.hasAssertions();

    const result = await classify({
      before: {
        "s/a/foo/dates.ts": body("dates"),
        "s/a/foo/foo.module.ts": moduleOf("Foo") + body("left"),
        "s/b/foo/foo.module.ts": moduleOf("Foo") + body("right"),
        "s/b/foo/names.ts": body("names"),
      },
      change: ({ move, remove, write }) => {
        move("s/a/foo/dates.ts", "s/c/foo/dates.ts");
        move("s/b/foo/names.ts", "s/c/foo/names.ts");
        remove("s/a/foo");
        remove("s/b/foo");
        write({ "s/c/foo/foo.module.ts": rewritten });
      },
    });

    expect(rows(result).toSorted()).toStrictEqual([
      "created module foo s/c/foo/foo.module.ts",
      "deleted module foo s/a/foo/foo.module.ts",
      "deleted module foo s/b/foo/foo.module.ts",
    ]);
  });
});
