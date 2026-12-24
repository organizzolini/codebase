import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";
import { CODOMETER_CHANGE_KINDS } from "@codometer/interface";

import { RenderFormatService } from "../../../render-format/render-format.service";

import { ChangeTableService } from "./change-table.service";

import type { ChangedItem } from "@codometer/interface";

const PULL_REQUEST_URL = "https://example.test/pull/1";
const MODULE = {
  changes: CODOMETER_CHANGE_KINDS,
  emoji: "🧱",
  label: "module",
  plural: "modules",
};
const TYPES = [MODULE];

/** Builds an item with only the fields a case cares about. */
function buildItem(overrides: Partial<ChangedItem>): ChangedItem {
  return {
    change: "created",
    edits: 1,
    name: "catalog",
    path: "apps/api/src/catalog.ts",
    project: "api",
    type: "module",
    ...overrides,
  };
}

describe(ChangeTableService, () => {
  let service: ChangeTableService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(ChangeTableService, {
      providers: [RenderFormatService],
    });

    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ChangeTableService, {
      providers: [RenderFormatService],
    });

    expect(instance).toBeInstanceOf(ChangeTableService);
  });

  /** The What and Where cells of the only row, unlinked. */
  function renderCells(items: ChangedItem[]): string[] {
    const { table: lines } = service.renderTable({
      items,
      pullRequestUrl: undefined,
      types: TYPES,
    });

    return lines.slice(2).join("\n").split(" | ").slice(2);
  }

  it("says there are no structural changes without items", () => {
    expect(
      service.renderTable({
        items: [],
        pullRequestUrl: undefined,
        types: TYPES,
      }).table,
    ).toStrictEqual(["No structural changes."]);
  });

  it("gives each change and type its own row, in the order given", () => {
    const { table: lines } = service.renderTable({
      items: [
        buildItem({}),
        buildItem({ change: "updated", name: "a" }),
        buildItem({ change: "updated", name: "b", type: "unlisted" }),
      ],
      pullRequestUrl: undefined,
      types: TYPES,
    });

    expect(lines.slice(2)).toStrictEqual([
      "| 🟢 Created | 🧱 1 module | `catalog` | `api` |",
      "| 🟡 Updated | 🧱 1 module | `a` | `api` |",
      "| 🟡 Updated |  1 unlisted | `b` | `api` |",
    ]);
  });

  it("lists the projects with the most items first, then by name", () => {
    const [, where] = renderCells([
      buildItem({ name: "a", project: "web" }),
      buildItem({ name: "b", project: "cli" }),
      buildItem({ name: "c", project: "api" }),
      buildItem({ name: "d", project: "web" }),
    ]);

    expect(where).toBe("`web`<br>`api`<br>`cli` |");
  });

  it("puts the project in front of a name two projects share", () => {
    const [what] = renderCells([
      buildItem({}),
      buildItem({ path: "apps/web/src/catalog.ts", project: "web" }),
      buildItem({ name: "other" }),
    ]);

    expect(what).toBe("`api/catalog`, `web/catalog`, `other`");
  });

  it("joins a name that starts with a slash to its project with one", () => {
    const [what] = renderCells([
      buildItem({ name: "/", project: "web" }),
      buildItem({ name: "/", project: "site" }),
      buildItem({ name: "/texts", project: "web" }),
    ]);

    expect(what).toBe("`web/`, `site/`, `/texts`");
  });

  it("uses the shortest unique end of the path where the project is shared too", () => {
    const [what] = renderCells(
      [
        "kubernetes/argocd/values/base.yaml",
        "kubernetes/grafana/values/base.yaml",
        "values/base.yaml",
      ].map((path) => buildItem({ name: "base.yaml", path })),
    );

    expect(what).toBe(
      "`argocd/values/base.yaml`, `grafana/values/base.yaml`, `values/base.yaml`",
    );
  });

  it("keeps the table intact around a pipe and a backtick", () => {
    const [what] = renderCells([buildItem({ name: "a|b`c" })]);

    expect(what).toBe("``a\\|b`c``");
  });

  it.each([
    [
      "README.md",
      "b335630551682c19a781afebcf4d07bf978fb1f8ac04c6bf87428ed5106870f5",
    ],
    [
      "docs/café | a b.md",
      "3a70875f9c5176de06f2646075f927530e3b4c4b850082cbdd50c69346945a67",
    ],
  ])("links %s by the hash of its path", (path, hash) => {
    const { table: lines } = service.renderTable({
      items: [buildItem({ change: "deleted", name: "gone", path })],
      pullRequestUrl: PULL_REQUEST_URL,
      types: TYPES,
    });

    expect(lines.at(-1)).toContain(
      `[\`gone\`](${PULL_REQUEST_URL}/files#diff-${hash})`,
    );
  });

  it("links every unlisted file under its own path", () => {
    expect(
      service.renderUnlisted({
        pullRequestUrl: PULL_REQUEST_URL,
        unlisted: ["README.md", "a [b].txt"],
      }),
    ).toStrictEqual([
      expect.stringMatching(
        /^\*\*Also changed:\*\* \[`README\.md`\]\(.+#diff-b335[\da-f]{60}\), \[`a \[b\]\.txt`\]\(.+\)$/,
      ),
    ]);
    expect(
      service.renderUnlisted({ pullRequestUrl: undefined, unlisted: [] }),
    ).toStrictEqual([]);
  });

  describe("renderUnchanged", () => {
    const HOOK = { ...MODULE, emoji: "🪝", label: "hook", plural: "hooks" };
    const PROJECT = {
      // Configured in another order than they are said in.
      changes: ["moved", "created", "deleted"] as const,
      emoji: "📦",
      label: "project",
      plural: "projects",
    };

    it("folds every type with no row, in the configured order", () => {
      expect(
        service.renderUnchanged({
          items: [buildItem({})],
          types: [PROJECT, ...TYPES, HOOK],
          unreadTypes: [],
        }),
      ).toStrictEqual([
        "<details>",
        "<summary>No changes in 2 types</summary>",
        "",
        "- 📦 projects (created, deleted or moved)",
        "- 🪝 hooks",
        "</details>",
      ]);
    });

    it("leaves out a type that a file under Problems may hold", () => {
      expect(
        service.renderUnchanged({
          items: [buildItem({})],
          types: [PROJECT, ...TYPES, HOOK],
          unreadTypes: ["project"],
        }),
      ).toStrictEqual([
        "<details>",
        "<summary>No changes in 1 type</summary>",
        "",
        "- 🪝 hooks",
        "</details>",
      ]);
    });

    it("says nothing when every type has a row, or none has", () => {
      expect(
        service.renderUnchanged({
          items: [buildItem({})],
          types: TYPES,
          unreadTypes: [],
        }),
      ).toStrictEqual([]);
      expect(
        service.renderUnchanged({ items: [], types: TYPES, unreadTypes: [] }),
      ).toStrictEqual([]);
    });
  });

  it("calls an item with no name by its path", () => {
    const [what] = renderCells([buildItem({ name: "" })]);

    expect(what).toBe("`apps/api/src/catalog.ts`");
  });

  it("lengthens a shortened path that another item is named", () => {
    const [what] = renderCells([
      buildItem({ path: "src/values/base.yaml" }),
      buildItem({ path: "src/other.yaml" }),
      buildItem({ name: "base.yaml", path: "a/named.yaml" }),
    ]);

    expect(what).toBe("`values/base.yaml`, `other.yaml`, `base.yaml`");
  });

  it("puts the project before a whole path that another item is named", () => {
    const [what] = renderCells([
      buildItem({ path: "base.yaml" }),
      buildItem({ path: "src/other.yaml" }),
      buildItem({ name: "base.yaml", path: "a/named.yaml" }),
    ]);

    expect(what).toBe("`api/base.yaml`, `other.yaml`, `base.yaml`");
  });
});
