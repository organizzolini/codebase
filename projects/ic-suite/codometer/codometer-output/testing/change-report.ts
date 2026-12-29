import { createHash } from "node:crypto";

import { CODOMETER_CHANGE_KINDS } from "@codometer/interface";

import type {
  ChangedItem,
  CodometerChangeReport,
  ProjectMetrics,
} from "@codometer/interface";

/** The run a sample report's baseline came from. */
export const BASELINE_URL = "https://example.test/actions/runs/1";

/** The pull request a sample report's names link into. */
export const PULL_REQUEST_URL = "https://example.test/pull/1";

/** What a sample report's types are called. */
export const TYPES = (
  [
    ["🧱", "NestJS module"],
    ["🤖", "GitHub workflow"],
    ["🔗", "GraphQL entity", "GraphQL entities"],
    ["🗄️", "TypeORM entity", "TypeORM entities"],
    ["🪝", "React hook"],
    ["🧭", "Agent skill"],
  ] as const
).map(([emoji, label, plural = `${label}s`]) => ({
  changes: CODOMETER_CHANGE_KINDS,
  emoji,
  label,
  plural,
}));

/** A report with something for every part of the section. */
export function buildReport(): CodometerChangeReport {
  return {
    failures: [{ project: "store", reason: "broken", subject: "codebase" }],
    items: [
      ...buildItems("created", "NestJS module", [
        ["events-query", "api"],
        ["group-order", "api"],
        ["ingest-run", "data"],
      ]),
      ...buildItems("updated", "GitHub workflow", [
        ["continuous-compliance.yml", "codebase"],
      ]),
      ...buildItems("updated", "GraphQL entity", [
        ["SelectionItemInput", "api"],
        ["CalendarGroup", "api"],
      ]),
      ...buildItems("deleted", "TypeORM entity", [
        ["Dimension", "store"],
        ["CalendarEventFact", "store"],
      ]),
      ...buildItems("moved", "React hook", [["useLevelPage", "presentation"]]),
    ],
    metrics: [buildSizes()],
    sizes: [buildSizes()],
    unlisted: ["scripts/run.sh"],
    unreadTypes: [],
    unweighed: [],
  };
}

/** The link to the file at a path in the sample pull request. */
export function link(name: string, path = name): string {
  const hash = [...createHash("sha256").update(path).digest()]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  return `[\`${name}\`](${PULL_REQUEST_URL}/files#diff-${hash})`;
}

/** Builds items of one row, each at a path named after it. */
function buildItems(
  change: ChangedItem["change"],
  type: string,
  items: [name: string, project: string][],
): ChangedItem[] {
  return items.map(([name, project]) => ({
    change,
    edits: 1,
    name,
    path: `${project}/${name}`,
    project,
    type,
  }));
}

/** A project's compiled size on each side, over a limit of 1 MB after. */
function buildSizes(): ProjectMetrics {
  const side = (value: number): ProjectMetrics["after"] => ({
    failures: [],
    targets: [
      {
        empty: false,
        files: 1,
        metrics: [
          {
            instances: null,
            limits: [
              {
                breached: value > 1_000_000,
                label: "Compiled JavaScript",
                severity: "fail",
                value: 1_000_000,
              },
            ],
            name: "dist.size",
            path: "size",
            unit: "bytes",
            value,
          },
        ],
        name: "dist",
      },
    ],
  });

  return { after: side(1_200_000), before: side(1_100_000), project: "web" };
}
