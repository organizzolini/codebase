import { createHash } from "node:crypto";

import { Inject, Injectable } from "@nestjs/common";

import { RenderFormatService } from "../../render-format.service";

import { CHANGE_CELLS, CHANGE_TABLE_HEADER } from "./change-table.constants";

import type {
  ChangeTypeName,
  RenderTableArguments,
  RenderUncoveredArguments,
} from "./change-table.types";
import type { ChangedItem } from "@codometer/interface";

/** Renders what a branch changed as one table, every name linked to its file. */
@Injectable()
export class ChangeTableService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(RenderFormatService)
    private readonly formatService: RenderFormatService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Items by a key, keys in the order they first appear. */
  private groupBy(
    items: readonly ChangedItem[],
    readKey: (item: ChangedItem) => string,
  ): Map<string, [ChangedItem, ...ChangedItem[]]> {
    const groups = new Map<string, [ChangedItem, ...ChangedItem[]]>();

    for (const item of items) {
      const group = groups.get(readKey(item));
      if (group === undefined) groups.set(readKey(item), [item]);
      else group.push(item);
    }

    return groups;
  }

  /** A name in code, linked to the file in the pull request's diff where there is one. */
  private link(
    name: string,
    path: string,
    pullRequestUrl: string | undefined,
  ): string {
    const code = this.formatService.formatCode(name);
    if (pullRequestUrl === undefined) return code;
    const hash = [...createHash("sha256").update(path).digest()]
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");

    return `[${code}](${pullRequestUrl}/files#diff-${hash})`;
  }

  /**
   * Names one row's items. A repeat gets its project in front, then the shortest unique end of its path.
   */
  private nameItems(items: readonly ChangedItem[]): Map<ChangedItem, string> {
    const names = new Map(items.map((item) => [item, item.name]));

    for (const group of this.groupBy(items, (item) => item.name).values()) {
      if (group.length === 1) continue;
      for (const item of group) {
        names.set(item, `${item.project}/${item.name}`);
      }
    }

    const repeated = this.groupBy(items, (item) => names.get(item) ?? "");
    for (const group of repeated.values()) {
      if (group.length === 1) continue;
      for (const item of group) names.set(item, this.shortestEnd(item, group));
    }

    return names;
  }

  /** One row: a change, a type, its items, and the projects holding them. */
  private renderRow(
    items: [ChangedItem, ...ChangedItem[]],
    types: readonly ChangeTypeName[],
    pullRequestUrl: string | undefined,
  ): string {
    const [{ change, type }] = items;
    const names = this.nameItems(items);
    const { emoji, label, plural } = types.find(
      (candidate) => candidate.label === type,
    ) ?? { emoji: "", label: type, plural: type };
    const cells = [
      CHANGE_CELLS[change],
      `${emoji} ${items.length} ${items.length === 1 ? label : plural}`,
      items
        .map((item) =>
          this.link(names.get(item) ?? item.name, item.path, pullRequestUrl),
        )
        .join(", "),
      this.renderWhere(items),
    ];

    // A pipe ends a cell even inside a code span, so every one is escaped.
    return `| ${cells.map((cell) => cell.replaceAll("|", String.raw`\|`)).join(" | ")} |`;
  }

  /** The projects holding a row's items, the most items first, then by name. */
  private renderWhere(items: readonly ChangedItem[]): string {
    return [...this.groupBy(items, (item) => item.project)]
      .toSorted(
        ([left, first], [right, second]) =>
          second.length - first.length || left.localeCompare(right),
      )
      .map(([project]) => this.formatService.formatCode(project))
      .join("<br>");
  }

  /** The fewest last parts of an item's path that no other in its group ends with. */
  private shortestEnd(
    item: ChangedItem,
    group: readonly ChangedItem[],
  ): string {
    const parts = item.path.split("/");
    const others = group
      .filter((other) => other.path !== item.path)
      .map((other) => `/${other.path}`);

    for (let length = 1; length < parts.length; length += 1) {
      const end = parts.slice(-length).join("/");
      if (others.every((other) => !other.endsWith(`/${end}`))) return end;
    }

    return item.path;
  }

  // 🌎 Public Methods

  /** The table of changes, one row for each change and type, in the order the items arrive. */
  public renderTable({
    items,
    pullRequestUrl,
    types,
  }: RenderTableArguments): string[] {
    if (items.length === 0) return ["No structural changes."];

    const rows = this.groupBy(items, (item) =>
      JSON.stringify([item.change, item.type]),
    );

    return [
      ...CHANGE_TABLE_HEADER,
      ...[...rows.values()].map((row) =>
        this.renderRow(row, types, pullRequestUrl),
      ),
    ];
  }

  /** One line linking every changed file no item accounts for. */
  public renderUncovered({
    pullRequestUrl,
    uncovered,
  }: RenderUncoveredArguments): string[] {
    if (uncovered.length === 0) return [];

    const links = uncovered.map((path) =>
      this.link(path, path, pullRequestUrl),
    );

    return [`**Also changed:** ${links.join(", ")}`];
  }
}
