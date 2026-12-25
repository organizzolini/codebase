import { Injectable } from "@nestjs/common";

import {
  LISTED_ENTRY_POINTS,
  REMAINS_NOTES,
  UNFOLDED_ENTRY_POINTS,
  UNFOLDED_ROWS,
} from "./comparison-report.constants";

import type {
  ComparisonItem,
  RenderComparisonArguments,
} from "./comparison-report.types";
import type {
  CallidescopeComparison,
  CallStackChange,
  CallStackUpdate,
  ComparedDepth,
} from "@callidescope/interface";

/**
 * Renders a comparison as markdown: the counts, then for each project the stacks
 * created and deleted, the depths and breadths that moved, and the stacks to read.
 */
@Injectable()
export class ComparisonReportService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** How many rows moved each way, the ways nothing moved left out. */
  private countChanges(comparison: CallidescopeComparison): string {
    const { created, deleted, updated } = comparison;
    const moved = (
      direction: (update: CallStackUpdate) => number,
    ): [number, number] => [
      updated.filter((update) => direction(update) > 0).length,
      updated.filter((update) => direction(update) < 0).length,
    ];
    const [deeper, shallower] = moved(
      ({ depth }) => (depth?.after.value ?? 0) - (depth?.before.value ?? 0),
    );
    const [wider, narrower] = moved(
      ({ breadth }) => (breadth?.after ?? 0) - (breadth?.before ?? 0),
    );
    const started = created.filter((change) => this.isEntryOnly(change)).length;
    const stopped = deleted.filter((change) => this.isEntryOnly(change)).length;
    // A list, not an object, so the words keep this order.
    const counts = (
      [
        [created.length - started, "created"],
        [deleted.length - stopped, "deleted"],
        [deeper, "deeper"],
        [shallower, "shallower"],
        [wider, "wider"],
        [narrower, "narrower"],
        [started, started === 1 ? "now an entry point" : "now entry points"],
        [
          stopped,
          stopped === 1 ? "no longer an entry point" : "no longer entry points",
        ],
      ] as const
    )
      .filter(([count]) => count > 0)
      .map(([count, words]) => `${String(count)} ${words}`);

    return counts.length === 0 ? "" : `**Call stacks:** ${counts.join(" · ")}`;
  }

  /** A depth, saying when the true one is at least that. */
  private formatDepth({ isLowerBound, value }: ComparedDepth): string {
    return `${isLowerBound ? "at least " : ""}${String(value)}`;
  }

  /** A name as HTML code, holding nothing markdown, HTML or a table would read. */
  private formatName(name: string): string {
    const escaped = name.replaceAll(
      /[&<>|`*_~[\]\\\r\n]/g,
      (character) => `&#${String(character.codePointAt(0))};`,
    );

    return `<code>${escaped}</code>`;
  }

  /** Whether a stack appeared or went only as its callable's role changed. */
  private isEntryOnly({ remains }: CallStackChange): boolean {
    return remains === "not-an-entry-point";
  }

  /** Names each address by its callable, adding the file where two would match. */
  private labelNames(
    addresses: readonly string[],
  ): (address: string) => string {
    const distinct = [...new Set(addresses)].map((address) =>
      this.shortenAddress(address),
    );

    return (address) => {
      const name = this.shortenAddress(address);
      const label = this.formatName(name);

      return distinct.indexOf(name) === distinct.lastIndexOf(name)
        ? label
        : `${label} ${this.formatName(`(${address.slice(0, address.indexOf("#"))})`)}`;
    };
  }

  /** Names a project's rows, told apart across both of its tables. */
  private labelRows(
    items: readonly ComparisonItem[],
  ): (address: string) => string {
    return this.labelNames(
      items.flatMap((item) => {
        if (item.kind === "change") {
          return [item.change.address];
        }

        return item.kind === "updated" ? [item.update.address] : [];
      }),
    );
  }

  /** What was created or deleted: table rows, and entry points alone. */
  private listChanges({ created, deleted }: CallidescopeComparison): {
    entries: ComparisonItem[];
    rows: ComparisonItem[];
  } {
    const changes = [
      ...created.map((change) => ({ change, side: "created" as const })),
      ...deleted.map((change) => ({ change, side: "deleted" as const })),
    ];

    return {
      entries: changes
        .filter(({ change }) => this.isEntryOnly(change))
        .map(({ change, side }) => ({
          change,
          kind: "entry" as const,
          projectName: change.projectName,
          started: side === "created",
        })),
      rows: changes
        .filter(({ change }) => !this.isEntryOnly(change))
        .map((item) => ({
          ...item,
          kind: "change" as const,
          projectName: item.change.projectName,
        })),
    };
  }

  /** Every row, stack and name there is to show, the last to be dropped first. */
  private listItems(comparison: CallidescopeComparison): ComparisonItem[] {
    const { entries, rows } = this.listChanges(comparison);

    return [
      ...comparison.updated.map((update) => ({
        kind: "updated" as const,
        projectName: update.projectName,
        update,
      })),
      ...rows,
      ...this.listStacks(comparison),
      ...entries,
    ];
  }

  /** The projects some items are of, in order. */
  private listProjects(items: readonly ComparisonItem[]): string[] {
    return [...new Set(items.map(({ projectName }) => projectName))].toSorted(
      (first, second) => first.localeCompare(second),
    );
  }

  /**
   * The stacks of what was created or got deeper, one for each chain no longer
   * chain ends with, marking the callables whose rows run down it.
   */
  private listStacks({
    created,
    updated,
  }: CallidescopeComparison): ComparisonItem[] {
    const found = [
      ...created
        .filter((change) => !this.isEntryOnly(change))
        .map((change) => ({ ...change, marked: [] })),
      ...updated.map((update) => ({ ...update, marked: [update.address] })),
    ].flatMap(({ frames = [], marked, projectName }) =>
      frames.length === 0 ? [] : [{ frames, marked, projectName }],
    );
    const isWithin = (
      inner: (typeof found)[number],
      outer: (typeof found)[number],
    ): boolean =>
      inner.projectName === outer.projectName &&
      `\n${outer.frames.join("\n")}`.endsWith(`\n${inner.frames.join("\n")}`);
    const kept = found.filter(
      (stack, index) =>
        !found.some(
          (other, position) =>
            isWithin(stack, other) &&
            // Of two the same, the first stands.
            (position < index || !isWithin(other, stack)),
        ),
    );

    return kept.map((stack) => ({
      frames: stack.frames,
      kind: "stack" as const,
      marked: found
        .filter((other) => isWithin(other, stack))
        .flatMap(({ marked }) => marked),
      projectName: stack.projectName,
    }));
  }

  /** The table of stacks created and deleted. */
  private renderChangeTable(
    changes: readonly {
      change: CallStackChange;
      side: "created" | "deleted";
    }[],
    label: (address: string) => string,
  ): string[] {
    return this.renderTable(
      "Created and deleted",
      ["Change", "Entry point", "Depth", "Note"],
      changes.map(({ change, side }) => {
        const note =
          change.remains === "calls-nothing" ? REMAINS_NOTES[side] : "";

        return `| ${side} | ${label(change.address)} | ${this.formatDepth(change.depth)} | ${note} |`;
      }),
    );
  }

  /** A folded section, or nothing when it is empty. */
  private renderDetails(title: string, count: number, body: string): string[] {
    return count === 0
      ? []
      : [
          `<details><summary>${title} (${String(count)})</summary>\n\n${body}\n\n</details>`,
        ];
  }

  /** The names that only started or stopped being entry points, by project. */
  private renderEntryOnly(items: readonly ComparisonItem[]): string[] {
    const entries = items.filter((item) => item.kind === "entry");
    const body = this.listProjects(entries).map((projectName) => {
      const own = entries.filter((item) => item.projectName === projectName);
      const label = this.labelNames(own.map(({ change }) => change.address));
      const lines = [false, true].flatMap((started) => {
        const names = own
          .filter((item) => item.started === started)
          .map(({ change }) => label(change.address))
          .toSorted((first, second) => first.localeCompare(second));

        return names.length === 0
          ? []
          : [`- ${started ? "now" : "no longer"}: ${names.join(", ")}`];
      });

      return `**${this.formatName(projectName)}**\n\n${lines.join("\n")}`;
    });

    return this.renderDetails(
      "Only started or stopped being an entry point",
      entries.length,
      body.join("\n\n"),
    );
  }

  /** The entry points a cause moved, a long list folded. */
  private renderEntryPoints(entryPoints: readonly string[]): string {
    const label = this.labelNames(entryPoints);
    const names = entryPoints
      .slice(0, LISTED_ENTRY_POINTS)
      .map((address) => label(address));

    if (entryPoints.length > LISTED_ENTRY_POINTS) {
      names.push(
        `…and ${String(entryPoints.length - LISTED_ENTRY_POINTS)} more`,
      );
    }

    const list = names.join("<br>");

    return entryPoints.length > UNFOLDED_ENTRY_POINTS
      ? `<details><summary>${String(entryPoints.length)} entry points</summary>${list}</details>`
      : list;
  }

  /** One project's tables and stacks. */
  private renderProject(
    projectName: string,
    items: readonly ComparisonItem[],
  ): string[] {
    const own = items.filter((item) => item.projectName === projectName);
    const stacks = own.filter((item) => item.kind === "stack");

    return [
      `### ${this.formatName(projectName)}`,
      ...this.renderTables(own),
      ...this.renderDetails(
        "Stacks, entry point first, unnamed callbacks left out",
        stacks.length,
        stacks.map((stack) => this.renderStack(stack)).join("\n"),
      ),
    ];
  }

  /** One chain of calls, the callables whose rows run down it in bold. */
  private renderStack({
    frames,
    marked,
  }: {
    frames: readonly string[];
    marked: readonly string[];
  }): string {
    const names = frames.map((address) => {
      const name = this.formatName(this.shortenAddress(address));

      return marked.includes(address) ? `<b>${name}</b>` : name;
    });

    return `- ${names.join(" → ")}`;
  }

  /** A titled table, folded when long, or nothing when it has no rows. */
  private renderTable(
    title: string,
    columns: readonly string[],
    rows: readonly string[],
  ): string[] {
    if (rows.length === 0) {
      return [];
    }

    const table = [
      `| ${columns.join(" | ")} |`,
      `|${" --- |".repeat(columns.length)}`,
      ...rows,
    ].join("\n");

    return rows.length > UNFOLDED_ROWS
      ? this.renderDetails(title, rows.length, table)
      : [`**${title}**\n\n${table}`];
  }

  /** One project's two tables, its rows named apart. */
  private renderTables(items: readonly ComparisonItem[]): string[] {
    const changes = items.filter((item) => item.kind === "change");
    const updates = items.filter((item) => item.kind === "updated");
    const label = this.labelRows(items);

    return [
      ...this.renderChangeTable(changes, label),
      ...this.renderUpdateTable(
        updates.map(({ update }) => update),
        label,
      ),
    ];
  }

  /** The one line naming the declared entry points that resolved nowhere. */
  private renderUnresolved({ unresolved }: CallidescopeComparison): string {
    const names = unresolved.map(
      ({ address, side }) => `${this.formatName(address)} (${side})`,
    );

    return names.length === 0
      ? ""
      : `**Declared entry points that resolve nowhere:** ${names.join(", ")}`;
  }

  /** The table of callables whose depth or breadth moved. */
  private renderUpdateTable(
    updates: readonly CallStackUpdate[],
    label: (address: string) => string,
  ): string[] {
    return this.renderTable(
      "Depth and breadth",
      ["Callable", "Depth", "Breadth", "Entry points moved"],
      updates.map(({ address, breadth, depth, entryPoints }) => {
        const depths =
          depth === undefined
            ? ""
            : `${this.formatDepth(depth.before)} → ${this.formatDepth(depth.after)}`;
        const breadths =
          breadth === undefined
            ? ""
            : `${String(breadth.before)} → ${String(breadth.after)}`;

        return `| ${label(address)} | ${depths} | ${breadths} | ${this.renderEntryPoints(entryPoints)} |`;
      }),
    );
  }

  /** The `Type.member` of an address. */
  private shortenAddress(address: string): string {
    return address.slice(address.indexOf("#") + 1);
  }

  // 🌎 Public Methods

  /** A comparison as markdown, and nothing at all for an empty one. */
  public render(args: RenderComparisonArguments): string {
    const items = this.listItems(args.comparison);
    const heading = [
      this.countChanges(args.comparison),
      this.renderUnresolved(args.comparison),
    ].filter(Boolean);
    const renderItems = (kept: number): string => {
      const shown = items.slice(0, kept);
      const left = items.length - kept;
      const projects = this.listProjects(
        shown.filter((item) => item.kind !== "entry"),
      );

      return [
        ...heading,
        ...projects.flatMap((name) => this.renderProject(name, shown)),
        ...this.renderEntryOnly(shown),
        ...(left === 0
          ? []
          : [
              `_${String(left)} ${left === 1 ? "item" : "items"} left out to fit._`,
            ]),
      ].join("\n\n");
    };
    const maximum = args.maximumCharacters ?? Number.POSITIVE_INFINITY;
    let kept = items.length;

    while (kept > 0 && renderItems(kept).length > maximum) {
      kept -= 1;
    }

    return renderItems(kept);
  }
}
