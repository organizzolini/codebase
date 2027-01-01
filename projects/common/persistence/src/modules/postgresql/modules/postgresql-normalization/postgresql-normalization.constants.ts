import type { PostgresNormalizationGrade } from "./postgresql-normalization.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Grades of findings that hold in every row read. */
export const POSTGRES_NORMALIZATION_CONFIRMED_GRADES: ReadonlySet<PostgresNormalizationGrade> =
  new Set<PostgresNormalizationGrade>(["declared", "observed", "sampled"]);

/** The parts of a report, in order, by the grades in each. */
export const POSTGRES_NORMALIZATION_CERTAINTIES: readonly {
  readonly grades: ReadonlySet<PostgresNormalizationGrade>;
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
];
