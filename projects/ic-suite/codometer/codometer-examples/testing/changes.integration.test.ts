import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";

import {
  exampleConfiguration,
  runCodometer,
  withCorpusCopy,
} from "./codometer.js";

/**
 * The `changes` example: what a branch created, updated, deleted and moved.
 *
 * The corpus is committed to a repository of its own, a branch changes it, and
 * the command the guide names compares the two.
 */

// 🌿 The repository

/** What `main` holds beside the corpus. */
const FIRST_COMMIT = {
  "skills/shipping/SKILL.md": "# Shipping\n\nSend an order.\n",
  "sql/reporting.down.sql": "DROP TABLE order_lines;\n",
  "typescript/codometer.config.ts": 'export default { format: "markdown" };\n',
  "typescript/project.json": "{}\n",
};

/** Writes files under a folder, making the folders they need. */
const write = (directory: string, files: Record<string, string>): void => {
  for (const [filePath, content] of Object.entries(files)) {
    const file = path.join(directory, filePath);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, content, { flag: "a" });
  }
};

/** Runs git in the repository, deaf to a hook's `GIT_*` variables. */
const git = (directory: string, ...args: string[]): void => {
  execFileSync("git", ["-C", directory, ...args], {
    env: Object.fromEntries(
      Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")),
    ),
    stdio: "pipe",
  });
};

/** Commits the corpus to `main`, then changes it on a branch. */
const buildBranch = (directory: string): void => {
  git(directory, "init", "--initial-branch", "main");
  git(directory, "config", "user.name", "Example");
  git(directory, "config", "user.email", "example@example.com");
  git(directory, "config", "commit.gpgsign", "false");
  write(directory, FIRST_COMMIT);
  git(directory, "add", "--all");
  git(directory, "commit", "--message", "main");
  git(directory, "switch", "--create", "branch");

  // Created.
  write(directory, {
    "skills/returns/SKILL.md": "# Returns\n\nTake an order back.\n",
    "typescript/orders/orders.types.ts":
      "\n/** Money paid back. */\nexport interface Refund {\n  amount: number;\n}\n",
  });
  // Updated: only the rollback, and a field of one interface.
  write(directory, { "sql/reporting.down.sql": "DROP TABLE orders;\n" });
  const catalog = path.join(directory, "typescript/catalog/catalog.service.ts");
  writeFileSync(
    catalog,
    readFileSync(catalog, "utf8").replace(
      "  price: number;\n",
      "  price: number;\n  stock: number;\n",
    ),
  );
  // Deleted.
  for (const name of ["tax.utilities.ts", "tax.utilities.unit.test.ts"]) {
    rmSync(path.join(directory, "typescript/checkout", name));
  }
  // Moved, its imports rewritten to match.
  for (const name of [
    "pricing.utilities.ts",
    "pricing.utilities.unit.test.ts",
  ]) {
    git(
      directory,
      "mv",
      `typescript/checkout/${name}`,
      `typescript/orders/${name}`,
    );
  }
  const pricing = path.join(
    directory,
    "typescript/orders/pricing.utilities.ts",
  );
  writeFileSync(
    pricing,
    readFileSync(pricing, "utf8").replace(
      "../orders/orders.types.js",
      "./orders.types.js",
    ),
  );
  // Listed by no type, and left out.
  write(directory, {
    "css/theme.css": "\n.refund {\n  color: red;\n}\n",
    "markdown/handbook.md": "\nRefunds take a week.\n",
  });
};

describe("every example configuration this package ships", () => {
  describe("changes", () => {
    it("prints one row for each change and type, linked on request", async () => {
      await withCorpusCopy(async (directory) => {
        buildBranch(directory);

        const command = [
          "compare",
          "--config",
          exampleConfiguration("changes", "codometer.config.ts"),
          "--base",
          "main",
        ];
        const plain = await runCodometer(command, directory);
        const linked = await runCodometer(
          [
            ...command,
            "--pull-request-url",
            "https://github.com/example/shop/pull/1",
          ],
          directory,
        );

        expect(plain.exitCode).toBe(0);
        expect(plain.standardOutput).toContain(
          [
            "| Change | Type | What | Where |",
            "| --- | --- | --- | --- |",
            "| 🟢 Created | 🧭 1 Skill | `returns` | `codebase` |",
            "| 🟢 Created | 🔷 1 Interface | `Refund` | `typescript` |",
            "| 🟡 Updated | 🔷 1 Interface | `CatalogItem` | `typescript` |",
            "| 🟡 Updated | 📊 1 Report | `reporting.sql` | `codebase` |",
            "| 🔴 Deleted | 🧮 1 Utility | `tax.utilities.ts` | `typescript` |",
            "| 🔵 Moved | 🧮 1 Utility | `pricing.utilities.ts` | `typescript` |",
            "",
            "**Also changed:** `css/theme.css`",
            "",
            "<details>",
            "<summary>No changes in 1 type</summary>",
            "",
            "- 🎨 Stylesheets (created or deleted)",
            "</details>",
            "",
            "<details>",
            "<summary>📈 All metrics</summary>",
          ].join("\n"),
        );
        expect(plain.standardOutput).not.toContain("handbook.md");

        expect(plain.standardOutput).toContain(
          "<summary><code>codebase</code>",
        );
        expect(plain.standardOutput).toContain(
          "<summary><code>typescript</code>",
        );
        expect(plain.standardOutput).not.toContain("Bundle sizes");

        // The guide shows what is printed, its columns padded.
        const guide = readFileSync(
          exampleConfiguration("changes", "README.md"),
          "utf8",
        ).replaceAll(/ +/g, " ");
        const quoted = guide
          .slice(guide.indexOf("## What prints"))
          .split("\n")
          .filter((line) => /^(\| [^-]|\*\*Also changed|- 🎨)/.test(line));

        expect(quoted).toHaveLength(10);

        for (const line of quoted.slice(0, 9)) {
          expect(`${plain.standardOutput}${linked.standardOutput}`).toContain(
            line,
          );
        }

        expect(linked.standardOutput).toContain(quoted[9]);
        expect(linked.standardOutput).toContain(
          "| 🟡 Updated | 📊 1 Report | [`reporting.sql`](https://github.com/example/shop/pull/1/files#diff-8de7f85e2d78507600ddce432e3402aa854db4c8822d341f35cf6b13ecd0818a) | `codebase` |",
        );
      });
    });

    it("refuses a configuration it cannot list from, naming each problem", async () => {
      const type = { emoji: "x", label: "Broken", plural: "Broken" };
      const projects = { configuration: "c.ts", marker: "m" };
      const types = [
        { ...type, files: "a", folders: "b", label: "Both" },
        { ...type, files: [], label: "Neither" },
        {
          ...type,
          extent: "file",
          folders: "a",
          label: "Folder",
          selector: "Program",
        },
        { ...type, changes: [], files: "a", label: "Silent" },
        {
          ...type,
          extent: "declaration",
          files: "a",
          label: "Undeclared",
          name: { from: "declaration" },
        },
        { ...type, files: "a", label: "Unreadable", selector: "[" },
        { ...type, files: "a", label: "Twice" },
        { ...type, files: "a", label: "Twice" },
      ];
      await withCorpusCopy(async (directory) => {
        writeFileTree(directory, {
          "broken.json": JSON.stringify({
            changes: { projects, types },
            format: "markdown",
          }),
          "unknown.json": JSON.stringify({
            changes: { ignored: [], projects, types: [] },
            format: "markdown",
          }),
          "without.json": JSON.stringify({ format: "markdown" }),
        });
        const compare = async (...args: string[]): Promise<string> => {
          const run = await runCodometer(["compare", ...args], directory);
          expect(run.exitCode).toBe(1);

          return run.standardError + run.standardOutput;
        };

        const broken = await compare(
          "--base",
          "main",
          "--config",
          "broken.json",
        );

        for (const message of [
          String.raw`names both \"files\" and \"folders\"`,
          "matches nothing",
          "matches folders, which no selector can search",
          "matches folders, and each owns all it holds",
          String.raw`has an empty \"changes\"`,
          String.raw`has the extent \"declaration\"`,
          "takes its name from a declaration",
          String.raw`has a \"selector\" that is not a selector`,
          "Two change types share the label",
        ]) {
          expect(broken).toContain(message);
        }

        await expect(
          compare("--base", "main", "--config", "unknown.json"),
        ).resolves.toContain("Unrecognized key");
        await expect(
          compare("--base", "main", "--config", "without.json"),
        ).resolves.toContain("declares no `changes`");
      });
    });

    it("refuses a comparison its flags or repository cannot answer", async () => {
      await withCorpusCopy(async (directory) => {
        const config = [
          "--config",
          exampleConfiguration("changes", "codometer.config.ts"),
        ];
        const compare = async (...args: string[]): Promise<string> => {
          const run = await runCodometer(["compare", ...args], directory);
          expect(run.exitCode).toBe(1);

          return run.standardError + run.standardOutput;
        };

        await expect(compare(...config, "--base", "")).resolves.toContain(
          "--base needs a ref",
        );
        await expect(
          compare(...config, "--base", "main", "--head", ""),
        ).resolves.toContain("--head needs a ref");
        await expect(compare("--base", "main")).resolves.toContain(
          "--config is required",
        );
        await expect(compare(...config)).resolves.toContain(
          "--base is required",
        );
        await expect(
          compare(...config, "--base", "main", "--maximum-characters", "many"),
        ).resolves.toContain(
          "--maximum-characters takes a positive whole number",
        );
        await expect(
          compare(
            ...config,
            "--base",
            "main",
            "--directory",
            createTemporaryDirectory("codometer-changes"),
          ),
        ).resolves.toContain("is not inside a git repository");

        buildBranch(directory);

        await expect(
          compare(...config, "--base", "nowhere"),
        ).resolves.toContain("names no commit of this repository");

        git(directory, "switch", "--discard-changes", "--orphan", "alone");
        git(directory, "commit", "--allow-empty", "--message", "alone");

        await expect(compare(...config, "--base", "main")).resolves.toContain(
          "share no commit",
        );
      });
    });
  });
});
