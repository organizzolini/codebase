import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationGrade,
} from "../../postgresql-normalization.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Grades of findings that hold in every row read. */
export const POSTGRES_NORMALIZATION_CONFIRMED_GRADES: ReadonlySet<PostgresNormalizationGrade> =
  new Set<PostgresNormalizationGrade>(["declared", "observed", "sampled"]);

/** The parts of a report, the surest first. */
export const POSTGRES_NORMALIZATION_CERTAINTIES: readonly {
  readonly grades: ReadonlySet<PostgresNormalizationGrade>;
  readonly name: string;
}[] = [
  {
    grades: POSTGRES_NORMALIZATION_CONFIRMED_GRADES,
    name: "Fully",
  },
  {
    grades: new Set<PostgresNormalizationGrade>(["near"]),
    name: "Partially",
  },
  {
    grades: new Set<PostgresNormalizationGrade>(["suspected"]),
    name: "Possibly",
  },
];

/** Kinds in report order, those that break a form first. */
export const POSTGRES_NORMALIZATION_KINDS: readonly PostgresNormalizationCandidate["kind"][] =
  [
    "dependency",
    "shortcut-foreign-key",
    "join-dependency",
    "copied-parent-column",
    "derived-column",
    "repeated-group",
  ];
