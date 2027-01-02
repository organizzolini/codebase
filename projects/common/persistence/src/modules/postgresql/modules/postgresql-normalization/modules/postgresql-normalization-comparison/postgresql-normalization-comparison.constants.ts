import { POSTGRES_NORMALIZATION_LEGEND } from "../postgresql-normalization-report/modules/postgresql-normalization-render/postgresql-normalization-render.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** What the section for a pull request says first. */
export const POSTGRES_NORMALIZATION_COMPARISON_INTRODUCTION = `A table repeats a fact when the same thing is written in many rows. ${POSTGRES_NORMALIZATION_LEGEND}`;

/** Said when nothing differs. */
export const POSTGRES_NORMALIZATION_NOTHING_CHANGED =
  "No repeated fact is new or gone.\n";

/** A row of a table of facts, without a bare pipe. */
export const POSTGRES_NORMALIZATION_ROW_PATTERN =
  /^\| (?<fact>(?:[^|\\]|\\.)*?) *\| (?<amount>(?:[^|\\]|\\.)*?) *\|$/u;

/** What a column follows from, its sources apart by semicolons. */
export const POSTGRES_NORMALIZATION_FOLLOWING_PATTERN =
  /^(?<column>`.+?`) (?:mostly follows|follows|may follow) from (?:(?:any|each) of: )?(?<sources>.+)$/u;

/** One source: its columns, the way from there, and its notes. */
export const POSTGRES_NORMALIZATION_SOURCE_PATTERN =
  /^(?<start>.+?)(?<route> through .+?)?(?: \((?<notes>[^()]+)\))?$/u;

/** The columns after a table in the list of untested ones. */
export const POSTGRES_NORMALIZATION_UNTESTED_COLUMNS_PATTERN =
  / \((?:`[^`]*`(?:, )?)+\)/gu;
