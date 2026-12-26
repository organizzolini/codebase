import { Injectable } from "@nestjs/common";

import {
  HEADING,
  LEGEND,
  LISTED_ENTRY_POINTS,
  REMAINS_NOTES,
  UNFOLDED_ENTRY_POINTS,
  UNFOLDED_ROWS,
  UNRESOLVED_TITLES,
} from "./comparison-report.constants";
import { ComparisonItemsService } from "./modules/comparison-items/comparison-items.service";

import type { RenderComparisonArguments } from "./comparison-report.types";
import type { ComparisonItem } from "./modules/comparison-items/comparison-items.types";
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

  constructor(
    private readonly comparisonItemsService: ComparisonItemsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** How many rows moved each way, the ways nothing moved left out. */
  private countChanges(
    comparison: CallidescopeComparison,
    items: readonly ComparisonItem[],
  ): string {
    const counts = this.comparisonItemsService.listCounts(comparison, items);

    return counts.length === 0 ? "" : `**Call stacks:** ${counts.join(" · ")}`;
  }

  /**
   * The most items that fit, by bisection: keeping one more all but never
   * shortens a report until the last, which also takes the note away.
   */
  private countFitting(
    comparison: CallidescopeComparison,
    items: readonly ComparisonItem[],
    maximum: number,
  ): number {
    let low = 0;
    let high = items.length - 1;

    while (low < high) {
      const middle = Math.ceil((low + high) / 2);

      if (this.renderKept(comparison, items, middle).length <= maximum) {
        low = middle;
      } else {
        high = middle - 1;
      }
    }

    return low;
  }

  /** Why a row names the entry points it does, or none. */
  private describeAffected(
    update: CallStackUpdate,
    label: (address: string) => string,
  ): string {
    const { address, countedCause, depth, entryPoints, movedOwnStack } = update;

    if (movedOwnStack === true || entryPoints.length > 0) {
      return this.renderEntryPoints(entryPoints, movedOwnStack === true);
    }

    if (depth === undefined) {
      return "none: depth unchanged";
    }

    if (countedCause === undefined) {
      return "none: no stack moved because of it";
    }

    // Named as its row is, a cause says nothing without its file.
    const sharesName =
      this.comparisonItemsService.shortenAddress(countedCause) ===
      this.comparisonItemsService.shortenAddress(address);
    const name = sharesName ? this.labelNames([address, countedCause]) : label;

    return `counted under ${name(countedCause)}`;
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

  /** Names each address by its callable, adding the file where two would match. */
  private labelNames(
    addresses: readonly string[],
  ): (address: string) => string {
    const counts = new Map<string, number>();

    for (const address of new Set(addresses)) {
      const name = this.comparisonItemsService.shortenAddress(address);

      counts.set(name, (counts.get(name) ?? 0) + 1);
    }

    return (address) => {
      const name = this.comparisonItemsService.shortenAddress(address);
      const label = this.formatName(name);

      return Number(counts.get(name)) > 1
        ? `${label} ${this.formatName(`(${address.slice(0, address.indexOf("#"))})`)}`
        : label;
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

  /** The projects some items are of, in order. */
  private listProjects(items: readonly ComparisonItem[]): string[] {
    return [...new Set(items.map(({ projectName }) => projectName))].toSorted(
      (first, second) => first.localeCompare(second),
    );
  }

  /** A name, in bold when its row changed. */
  private markName(name: string, isMarked: boolean): string {
    return isMarked ? `<b>${name}</b>` : name;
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

  /** The entry points a cause moved, itself first, a long list folded. */
  private renderEntryPoints(
    entryPoints: readonly string[],
    itself: boolean,
  ): string {
    const label = this.labelNames(entryPoints);
    const names = [
      ...(itself ? ["itself"] : []),
      ...entryPoints
        .slice(0, LISTED_ENTRY_POINTS)
        .map((address) => label(address)),
    ];
    const total = entryPoints.length + (itself ? 1 : 0);

    if (entryPoints.length > LISTED_ENTRY_POINTS) {
      names.push(
        `…and ${String(entryPoints.length - LISTED_ENTRY_POINTS)} more`,
      );
    }

    const list = names.join("<br>");

    return total > UNFOLDED_ENTRY_POINTS
      ? `<details><summary>${String(total)} entry points</summary>${list}</details>`
      : list;
  }

  /** What comes above the projects: counts, their words, what did not resolve. */
  private renderHeading(
    comparison: CallidescopeComparison,
    items: readonly ComparisonItem[],
    shown: readonly ComparisonItem[],
  ): string[] {
    const counts = this.countChanges(comparison, items);

    return [
      ...(counts === "" ? [] : [counts, LEGEND]),
      ...this.renderUnresolved(shown),
    ];
  }

  /** Every section of a report showing the first `kept` items. */
  private renderKept(
    comparison: CallidescopeComparison,
    items: readonly ComparisonItem[],
    kept: number,
  ): string {
    const shown = items.slice(0, kept);
    const sections = [
      ...this.renderHeading(comparison, items, shown),
      ...this.renderProjects(shown),
      ...this.renderEntryOnly(shown),
      ...this.renderNote(items.length - kept),
    ];

    return sections.length === 0 ? "" : [HEADING, ...sections].join("\n\n");
  }

  /** The line saying how much was left out, when anything was. */
  private renderNote(left: number): string[] {
    return left === 0
      ? []
      : [`_${String(left)} ${left === 1 ? "item" : "items"} left out to fit._`];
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
      ...this.renderStacks(stacks),
    ];
  }

  /** A section for each project with rows or stacks to show. */
  private renderProjects(shown: readonly ComparisonItem[]): string[] {
    const projects = this.listProjects(
      shown.filter(
        (item) => item.kind !== "entry" && item.kind !== "unresolved",
      ),
    );

    return projects.flatMap((name) => this.renderProject(name, shown));
  }

  /** Chains equal but for their entry point, as one line. */
  private renderStack(
    group: readonly (ComparisonItem & { kind: "stack" })[],
  ): string {
    const entries = group.map(({ frames }) => String(frames[0]));
    const label = this.labelNames(entries);
    const heads = group
      .slice(0, LISTED_ENTRY_POINTS)
      .map(({ frames, marked }) => {
        const entry = String(frames[0]);

        return this.markName(label(entry), marked.includes(entry));
      });

    if (group.length > LISTED_ENTRY_POINTS) {
      heads.push(`…and ${String(group.length - LISTED_ENTRY_POINTS)} more`);
    }

    // A group starts in one project, so it is said once, if any stack needs it.
    const startsIn = group.find(
      (stack) => stack.startsIn !== undefined,
    )?.startsIn;
    const where =
      startsIn === undefined ? "" : `in ${this.formatName(startsIn)}: `;
    const marked = new Set(group.flatMap((stack) => stack.marked));
    const shared = (group[0]?.frames.slice(1) ?? []).map((address) =>
      this.markName(
        this.formatName(this.comparisonItemsService.shortenAddress(address)),
        marked.has(address),
      ),
    );

    return `- ${where}${[heads.join(", "), ...shared].join(" → ")}`;
  }

  /** A project's stacks, folded, a line for those sharing a tail. */
  private renderStacks(
    stacks: readonly (ComparisonItem & { kind: "stack" })[],
  ): string[] {
    const groups = this.comparisonItemsService.groupStacks(stacks);
    const shared = groups.some((group) => group.length > 1)
      ? "; names separated by commas share the rest of the stack"
      : "";

    return this.renderDetails(
      `Stacks, entry point first, unnamed callbacks left out${shared}`,
      stacks.length,
      groups.map((group) => this.renderStack(group)).join("\n"),
    );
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

  /** The one line naming the declared entry points that did not resolve. */
  private renderUnresolved(items: readonly ComparisonItem[]): string[] {
    const unresolved = items.filter((item) => item.kind === "unresolved");
    const parts = UNRESOLVED_TITLES.flatMap(([reason, title]) => {
      const names = unresolved
        .filter((item) => item.reason === reason)
        .map((item) => {
          const where =
            item.declaredBy === undefined
              ? ""
              : ` in ${this.formatName(item.declaredBy)}`;

          return `${this.formatName(item.address)}${where} (${item.sides})`;
        });

      return names.length === 0 ? [] : [`**${title}:** ${names.join(", ")}`];
    });

    return parts.length === 0 ? [] : [parts.join(" · ")];
  }

  /** The table of callables whose depth or breadth moved. */
  private renderUpdateTable(
    updates: readonly CallStackUpdate[],
    label: (address: string) => string,
  ): string[] {
    return this.renderTable(
      "Depth and breadth",
      ["Callable", "Depth", "Breadth", "Entry points affected"],
      updates.map((update) => {
        const { address, breadth, depth } = update;
        const depths =
          depth === undefined
            ? ""
            : `${this.formatDepth(depth.before)} → ${this.formatDepth(depth.after)}`;
        const breadths =
          breadth === undefined
            ? ""
            : `${String(breadth.before)} → ${String(breadth.after)}`;

        return `| ${label(address)} | ${depths} | ${breadths} | ${this.describeAffected(update, label)} |`;
      }),
    );
  }

  // 🌎 Public Methods

  /**
   * A comparison as markdown, never longer than asked: empty when nothing
   * changed, and `undefined` when a limit leaves no room for what did.
   */
  public render(args: RenderComparisonArguments): string | undefined {
    const comparison = this.comparisonItemsService.nameProjects(
      args.comparison,
    );
    const items = this.comparisonItemsService.listItems(comparison);
    const maximum = args.maximumCharacters ?? Number.POSITIVE_INFINITY;
    const whole = this.renderKept(comparison, items, items.length);

    if (whole.length <= maximum) {
      return whole;
    }

    const kept = this.countFitting(comparison, items, maximum);
    const note = this.renderNote(items.length).join("");

    // A limit too small for even the counts gets less, never more.
    return [
      this.renderKept(comparison, items, kept),
      [HEADING, this.countChanges(comparison, items), note].join("\n\n"),
      note,
    ].find((markdown) => markdown !== "" && markdown.length <= maximum);
  }
}
