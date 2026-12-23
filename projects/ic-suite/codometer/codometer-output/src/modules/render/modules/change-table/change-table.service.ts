import { createHash } from "node:crypto";

import { Inject, Injectable } from "@nestjs/common";

import { RenderFormatService } from "../../render-format.service";

import {
  CHANGE_CELLS,
  CHANGE_TABLE_HEADER,
  UNNAMED_CELL,
} from "./change-table.constants";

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
    // Nothing is dropped for want of a name: its path stands in.
    const names = new Map(
      items.map((item) => [item, item.name === "" ? item.path : item.name]),
    );

    for (const group of this.formatService
      .groupBy(items, (item) => item.name)
      .values()) {
      if (group.length === 1) continue;
      for (const item of group) {
        names.set(item, `${item.project}/${item.name}`);
      }
    }

    this.shortenRepeats(items, names);

    return names;
  }

  /** Every name in one row, each linked to its file. */
  private renderNames(
    items: readonly ChangedItem[],
    pullRequestUrl: string | undefined,
  ): string {
    const names = this.nameItems(items);

    return items
      .map((item) =>
        this.link(names.get(item) ?? item.name, item.path, pullRequestUrl),
      )
      .join(", ");
  }

  /** One row: a change, a type, what is said of its items, and the projects holding them. */
  private renderRow(
    items: [ChangedItem, ...ChangedItem[]],
    types: readonly ChangeTypeName[],
    what: string,
  ): string {
    const [{ change, type }] = items;
    const { emoji, label, plural } = types.find(
      (candidate) => candidate.label === type,
    ) ?? { emoji: "", label: type, plural: type };
    const cells = [
      CHANGE_CELLS[change],
      `${emoji} ${items.length} ${items.length === 1 ? label : plural}`,
      what,
      this.renderWhere(items),
    ];

    return `| ${cells.map((cell) => this.formatService.formatCell(cell)).join(" | ")} |`;
  }

  /** The table's lines, or the line saying there is nothing to table. */
  private renderRows(
    { items, types }: RenderTableArguments,
    renderWhat: (row: readonly ChangedItem[]) => string,
  ): string[] {
    if (items.length === 0) return ["No structural changes."];

    const rows = this.formatService.groupBy(items, (item) =>
      JSON.stringify([item.change, item.type]),
    );

    return [
      ...CHANGE_TABLE_HEADER,
      ...[...rows.values()].map((row) =>
        this.renderRow(row, types, renderWhat(row)),
      ),
    ];
  }

  /** The projects holding a row's items, the most items first, then by name. */
  private renderWhere(items: readonly ChangedItem[]): string {
    return [...this.formatService.groupBy(items, (item) => item.project)]
      .toSorted(
        ([left, first], [right, second]) =>
          second.length - first.length || left.localeCompare(right),
      )
      .map(([project]) => this.formatService.formatCode(project))
      .join("<br>");
  }

  /** Gives items still reading alike a shortened path, one that no other item is named. */
  private shortenRepeats(
    items: readonly ChangedItem[],
    names: Map<ChangedItem, string>,
  ): void {
    const labels = new Map(names);
    const repeated = this.formatService.groupBy(
      items,
      (item) => labels.get(item) ?? "",
    );
    for (const group of repeated.values()) {
      if (group.length === 1) continue;
      // What a shortened path must not read as: another item's name.
      const taken = new Set(
        items.flatMap((other) =>
          group.includes(other) ? [] : [labels.get(other)],
        ),
      );
      for (const item of group) {
        const own = items.filter((other) => other !== item);
        names.set(
          item,
          this.shortestEnd(
            item,
            group,
            new Set([...taken, ...own.map((other) => other.name)]),
          ),
        );
      }
    }
  }

  /** The fewest last parts of an item's path that read as nothing else in its row. */
  private shortestEnd(
    item: ChangedItem,
    group: readonly ChangedItem[],
    taken: ReadonlySet<string | undefined>,
  ): string {
    const parts = item.path.split("/");
    const others = group
      .filter((other) => other.path !== item.path)
      .map((other) => `/${other.path}`);

    for (let length = 1; length < parts.length; length += 1) {
      const end = parts.slice(-length).join("/");
      if (taken.has(end)) continue;
      if (others.every((other) => !other.endsWith(`/${end}`))) return end;
    }

    return taken.has(item.path) ? `${item.project}/${item.path}` : item.path;
  }

  // 🌎 Public Methods

  /** The table of changes, one row for each change and type, in the order the items arrive. */
  public renderTable(args: RenderTableArguments): string[] {
    return this.renderRows(args, (row) =>
      this.renderNames(row, args.pullRequestUrl),
    );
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

  /** The same table, line for line, naming nothing. */
  public renderUnnamedTable(args: RenderTableArguments): string[] {
    return this.renderRows(args, () => UNNAMED_CELL);
  }
}
