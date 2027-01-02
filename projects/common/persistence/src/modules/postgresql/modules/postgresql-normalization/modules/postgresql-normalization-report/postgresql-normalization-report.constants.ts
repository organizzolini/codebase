import { z } from "zod";

import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationGrade,
} from "../../postgresql-normalization.types";

// 🔐 Private Constants

const foreignKeySchema = z.object({
  columns: z.array(z.string()),
  referencedColumns: z.array(z.string()),
  referencedTable: z.string(),
});

const candidateSchema = z.discriminatedUnion("kind", [
  z.object({
    column: z.string(),
    foreignKey: foreignKeySchema,
    kind: z.literal("copied-parent-column"),
    table: z.string(),
  }),
  z.object({
    breaks: z.enum(["2NF", "3NF/BCNF"]),
    dependents: z.array(z.string()),
    determinant: z.array(z.string()),
    kind: z.literal("dependency"),
    table: z.string(),
  }),
  z.object({
    column: z.string(),
    kind: z.literal("derived-column"),
    maintained: z.boolean(),
    table: z.string(),
  }),
  z.object({
    determinant: z.array(z.string()),
    kind: z.literal("independent-lists"),
    lists: z.tuple([z.array(z.string()), z.array(z.string())]),
    table: z.string(),
  }),
  z.object({
    columns: z.array(z.string()),
    kind: z.literal("repeated-group"),
    table: z.string(),
  }),
  z.object({
    columns: z.array(z.string()),
    kind: z.literal("shortcut-foreign-key"),
    path: z.array(foreignKeySchema),
    shortcut: foreignKeySchema,
    table: z.string(),
  }),
  z.object({
    childKey: foreignKeySchema,
    childTable: z.string(),
    column: z.string(),
    kind: z.literal("stored-total"),
    table: z.string(),
  }),
]);

const findingSchema = z.object({
  candidate: candidateSchema,
  doubts: z
    .object({ blank: z.boolean(), prose: z.array(z.string()) })
    .exactOptional(),
  grade: z.enum(["declared", "near", "observed", "sampled", "suspected"]),
  possibleSnapshot: z.boolean().exactOptional(),
  redundantCells: z.number().exactOptional(),
  rows: z.number().exactOptional(),
  sampledRows: z.number().exactOptional(),
  score: z.number().exactOptional(),
  support: z.number().exactOptional(),
});

// 🔑 Public Constants

/** Grades of findings that hold in every row read. */
export const POSTGRES_NORMALIZATION_CONFIRMED_GRADES: ReadonlySet<PostgresNormalizationGrade> =
  new Set<PostgresNormalizationGrade>(["declared", "observed", "sampled"]);

/** The parts of a report, in order, doubted findings in the last. */
export const POSTGRES_NORMALIZATION_CERTAINTIES: readonly {
  readonly grades: ReadonlySet<PostgresNormalizationGrade>;
  readonly isDoubted?: boolean;
  readonly title: string;
}[] = [
  { grades: POSTGRES_NORMALIZATION_CONFIRMED_GRADES, title: "Confirmed" },
  {
    grades: new Set<PostgresNormalizationGrade>(["near"]),
    title: "Almost true",
  },
  {
    grades: new Set<PostgresNormalizationGrade>(["suspected"]),
    title: "Suspected",
  },
  {
    grades: new Set<PostgresNormalizationGrade>([
      ...POSTGRES_NORMALIZATION_CONFIRMED_GRADES,
      "near",
    ]),
    isDoubted: true,
    title: "Low confidence",
  },
];

/** An array of strings or of joined arrays, spread over lines. */
export const POSTGRES_NORMALIZATION_SPREAD_ARRAY_PATTERN =
  /^.*\[\n(?: *(?:"(?:[^"\\]|\\.)*"|\[".*"\]),?\n)+ *\],?$/gmu;

/** Kinds in report order, those that break a form first. */
export const POSTGRES_NORMALIZATION_KINDS: readonly PostgresNormalizationCandidate["kind"][] =
  [
    "dependency",
    "shortcut-foreign-key",
    "independent-lists",
    "copied-parent-column",
    "stored-total",
    "derived-column",
    "repeated-group",
  ];

/** The width up to which oxfmt keeps an array on one line. */
export const POSTGRES_NORMALIZATION_LINE_WIDTH = 80;

/** A recorded report; its key order is also the order written. */
export const POSTGRES_NORMALIZATION_REPORT_SCHEMA = z.object({
  skipped: z.array(
    z.object({
      columns: z.array(z.string()).exactOptional(),
      reason: z.string(),
      table: z.string(),
    }),
  ),
  tables: z.array(
    z.object({
      cells: z.number().exactOptional(),
      columns: z.array(z.string()),
      findings: z.array(findingSchema),
      name: z.string(),
      normalForm: z.enum(["1NF", "2NF", "3NF", "4NF", "BCNF"]).exactOptional(),
      redundantCells: z.number().exactOptional(),
      unjudged: z
        .enum([
          "no rows",
          "no unique key",
          "not tested",
          "schema only",
          "undecided",
        ])
        .exactOptional(),
    }),
  ),
});
