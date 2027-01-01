import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationReferencesService } from "../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.service";
import { POSTGRES_NORMALIZATION_LATE_REASON } from "../../../postgresql-normalization-query/postgresql-normalization-query.constants";
import { PostgresqlNormalizationReportService } from "../../postgresql-normalization-report.service";
import { PostgresqlNormalizationFormService } from "../postgresql-normalization-form/postgresql-normalization-form.service";
import { FindingSentencesService } from "../postgresql-normalization-render/modules/finding-sentences/finding-sentences.service";
import { PostgresqlNormalizationRenderService } from "../postgresql-normalization-render/postgresql-normalization-render.service";

import { PostgresqlNormalizationRecordService } from "./postgresql-normalization-record.service";

import type {
  PostgresNormalizationAnalysis,
  PostgresNormalizationCandidate,
  PostgresNormalizationFinding,
  PostgresNormalizationReport,
  PostgresNormalizationReportTable,
  PostgresNormalizationSkip,
} from "../../../../postgresql-normalization.types";

const NAME = "sample.visits";

const PROVIDERS = [
  FindingSentencesService,
  PostgresqlNormalizationFormService,
  PostgresqlNormalizationReferencesService,
  PostgresqlNormalizationRenderService,
  PostgresqlNormalizationReportService,
];

const COLUMNS = ["id", "zip", "city", "region", "note_id", "label", "phones"];

/** A table whose rows were tested. */
const table = (
  findings: PostgresNormalizationFinding[] = [],
  overrides: Partial<PostgresNormalizationReportTable> = {},
): PostgresNormalizationReportTable => ({
  cells: 700,
  columns: COLUMNS,
  findings,
  name: NAME,
  normalForm: "4NF",
  redundantCells: 0,
  ...overrides,
});

const notes = table([], { columns: ["id", "label"], name: "sample.notes" });

/** A table no rows of which were tested. */
const untested = (
  findings: PostgresNormalizationFinding[] = [],
  overrides: Partial<PostgresNormalizationReportTable> = {},
): PostgresNormalizationReportTable => ({
  columns: COLUMNS,
  findings,
  name: NAME,
  unjudged: "schema only",
  ...overrides,
});

const report = (
  tables: PostgresNormalizationReportTable[],
  ...skipped: PostgresNormalizationSkip[]
): PostgresNormalizationReport => ({ skipped, tables });

/** A run that gave `current`, whose rows contradict `findings`. */
const run = (
  current: PostgresNormalizationReport,
  ...findings: PostgresNormalizationFinding[]
): Omit<PostgresNormalizationAnalysis, "examples"> => ({
  ...current,
  refuted: findings.map(({ candidate }) => ({ candidate, sampled: false })),
});

const dependency = (
  determinant: string,
  dependent: string,
  overrides: Partial<PostgresNormalizationFinding> = {},
): PostgresNormalizationFinding => ({
  candidate: {
    breaks: "3NF/BCNF",
    dependents: [dependent],
    determinant: determinant.split("+"),
    kind: "dependency",
    table: NAME,
  },
  grade: "observed",
  redundantCells: 90,
  rows: 100,
  score: 1,
  support: 10,
  ...overrides,
});

const suspect = (
  candidate: PostgresNormalizationCandidate,
): PostgresNormalizationFinding => ({ candidate, grade: "suspected" });

const zip = dependency("zip", "city");

const copy: PostgresNormalizationFinding = {
  candidate: {
    column: "label",
    foreignKey: {
      columns: ["note_id"],
      referencedColumns: ["id"],
      referencedTable: "sample.notes",
    },
    kind: "copied-parent-column",
    table: NAME,
  },
  grade: "observed",
};

const phones = suspect({
  columns: ["phones"],
  kind: "repeated-group",
  table: NAME,
});

describe(PostgresqlNormalizationRecordService, () => {
  let service: PostgresqlNormalizationRecordService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PostgresqlNormalizationRecordService,
      { providers: PROVIDERS },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationRecordService,
      { providers: PROVIDERS },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationRecordService);
  });

  describe("what is new", () => {
    it("is every finding when nothing is recorded", () => {
      const findings = [zip, phones, suspect(copy.candidate)];

      expect(
        service.compare(undefined, run(report([table(findings)]))),
      ).toStrictEqual({ gone: [], new: findings });
    });

    it("tells a finding apart from one recorded and one gone", () => {
      const region = dependency("zip", "region");
      const label = dependency("label", "city");

      expect(
        service.compare(
          report([table([zip, region])]),
          run(report([table([zip, label])]), region),
        ),
      ).toStrictEqual({ gone: [region], new: [label] });
    });

    it("is none when only counts, the broken form, or a confirmed grade change", () => {
      const grown = dependency("zip", "city", {
        candidate: {
          breaks: "2NF",
          dependents: ["city"],
          determinant: ["zip"],
          kind: "dependency",
          table: NAME,
        },
        redundantCells: 9000,
        rows: 10_000,
      });

      for (const current of [
        grown,
        dependency("zip", "city", { grade: "sampled", sampledRows: 50 }),
        dependency("zip", "city", { grade: "near", score: 0.97 }),
      ]) {
        expect(
          service.compare(
            report([table([zip])]),
            run(report([table([current])])),
          ),
        ).toStrictEqual({ gone: [], new: [] });
      }

      expect(
        service.compare(
          report([table([copy])]),
          run(report([table([suspect(copy.candidate)])])),
        ),
      ).toStrictEqual({ gone: [], new: [] });
    });

    it.each(["declared", "near", "observed", "sampled"] as const)(
      "is a finding suspected before and %s now",
      (grade) => {
        const current = { ...copy, grade };

        expect(
          service.compare(
            report([table([suspect(copy.candidate)])]),
            run(report([table([current])])),
          ),
        ).toStrictEqual({ gone: [], new: [current] });
      },
    );

    it.each<[string, PostgresNormalizationReport]>([
      ["was tested", report([table(), notes])],
      ["held no rows", report([untested(), notes])],
      [
        "stopped its tests",
        report([table(), notes], { reason: "a reason", table: NAME }),
      ],
      ["was skipped", report([notes], { reason: "a reason", table: NAME })],
      [
        "was skipped, as was the one linked",
        report(
          [],
          { reason: "a reason", table: NAME },
          { reason: "a reason", table: notes.name },
        ),
      ],
    ])("is no suspicion about a recorded table that %s", (_, recorded) => {
      const findings = [suspect(copy.candidate)];

      expect(
        service.compare(recorded, run(report([untested(findings), notes]))),
      ).toStrictEqual({ gone: [], new: [] });
    });

    it.each([
      ["the table was not recorded", report([notes])],
      [
        "the column was not there",
        report([
          table([], { columns: ["id", "zip", "city", "label", "phones"] }),
          notes,
        ]),
      ],
    ])("is a suspicion when %s", (_, recorded) => {
      const findings = [suspect(copy.candidate)];

      expect(
        service.compare(recorded, run(report([untested(findings), notes]))).new,
      ).toStrictEqual(findings);
    });

    it("is a suspicion about a link to a table that was not there", () => {
      const finding = suspect(copy.candidate);

      expect(
        service.compare(report([table()]), run(report([untested([finding])])))
          .new,
      ).toStrictEqual([finding]);
    });

    it("is what only the schema shows, whatever rows were tested", () => {
      expect(
        service.compare(report([table()]), run(report([table([phones])]))).new,
      ).toStrictEqual([phones]);
      // A table that could not be read had no chance to show it.
      expect(
        service.compare(
          report([], { reason: "a reason", table: NAME }),
          run(report([table([phones])])),
        ).new,
      ).toStrictEqual([]);
    });

    it("tells two ways to split the same lists apart", () => {
      const split = (
        ...lists: [string[], string[]]
      ): PostgresNormalizationFinding => ({
        candidate: {
          determinant: ["zip"],
          kind: "independent-lists",
          lists,
          table: NAME,
        },
        grade: "observed",
      });
      const current = split(["city", "label"], ["region"]);

      expect(
        service.compare(
          report([table([split(["city"], ["label", "region"])])]),
          run(report([table([current])])),
        ).new,
      ).toStrictEqual([current]);
    });
  });

  describe("what is gone", () => {
    /** Which of the recorded findings `current` shows to be gone. */
    const findGone = (
      current: Omit<PostgresNormalizationAnalysis, "examples">,
      ...recorded: PostgresNormalizationFinding[]
    ): PostgresNormalizationFinding[] =>
      service.compare(report([table(recorded), notes]), current).gone;

    it("is what the rows contradict, within a table and across two", () => {
      const region = dependency("zip", "region");

      expect(
        findGone(run(report([table(), notes]), zip, copy), zip, region, copy),
      ).toStrictEqual([zip, copy]);
    });

    it.each<[string, PostgresNormalizationReport]>([
      ["tested without a contradiction", report([table(), notes])],
      ["read for its schema alone", report([untested(), notes])],
      ["skipped", report([notes], { reason: "a reason", table: NAME })],
      [
        "in a schema that was not read",
        report([table([], { name: "other.visits" })]),
      ],
    ])("is nothing of a table %s", (_, current) => {
      expect(findGone(run(current), zip, copy)).toStrictEqual([]);
    });

    it("is nothing found in all rows when only a sample contradicts it", () => {
      const sampled = dependency("label", "city", {
        grade: "sampled",
        sampledRows: 50,
      });
      const recorded = [
        zip,
        dependency("zip", "region", { grade: "near" }),
        sampled,
      ];
      const current = {
        ...report([table(), notes]),
        refuted: recorded.map(({ candidate }) => ({
          candidate,
          sampled: true,
        })),
      };

      expect(findGone(current, ...recorded)).toStrictEqual([sampled]);
    });

    it.each<[string, PostgresNormalizationReport]>([
      ["a table", report([notes])],
      [
        "a column",
        report([
          untested([], { columns: ["id", "city", "label", "phones"] }),
          notes,
        ]),
      ],
    ])(
      "is what the schema lost %s of, though no rows were read",
      (_, current) => {
        expect(findGone(run(current), zip, copy)).toStrictEqual([zip, copy]);
      },
    );

    it("is a link to a table that the schema lost", () => {
      expect(findGone(run(report([untested()])), zip, copy)).toStrictEqual([
        copy,
      ]);
    });

    it("is what only the schema showed, unless its table was skipped", () => {
      expect(
        findGone(run(report([untested(), notes])), zip, phones),
      ).toStrictEqual([phones]);
      expect(
        findGone(
          run(report([notes], { reason: "a reason", table: NAME })),
          phones,
        ),
      ).toStrictEqual([]);
    });
  });

  describe("what a recording keeps", () => {
    const late = (...columns: string[]): PostgresNormalizationReport =>
      report([table([zip])], {
        columns,
        reason: POSTGRES_NORMALIZATION_LATE_REASON,
        table: NAME,
      });

    it("is the recorded report when only what ran out of time differs", () => {
      const recorded = late("city", "zip");

      expect(service.settle(recorded, late("label"))).toBe(recorded);
    });

    it.each<[string, PostgresNormalizationReport | undefined]>([
      ["nothing is recorded", undefined],
      ["no time ran out before", report([table([zip])])],
      [
        "a count differs too",
        { ...late("city"), tables: [table([zip], { cells: 1400 })] },
      ],
      [
        "other columns are left out for another reason",
        report([table([zip])], {
          columns: ["label"],
          reason: "a reason",
          table: NAME,
        }),
      ],
    ])("is the current report when %s", (_, recorded) => {
      const current = late("label");

      expect(service.settle(recorded, current)).toBe(current);
    });
  });

  describe("the section for a pull request", () => {
    it("is empty when nothing differs", () => {
      expect(
        service.renderComparison("Repeated facts", { gone: [], new: [] }),
      ).toBe("");
    });

    it("says in the report's own sentences what is new and what is gone", () => {
      const region = dependency("zip", "region", { redundantCells: 12_345 });
      const other = {
        ...suspect({
          columns: ["a|b", "@someone", "`c\nd"],
          kind: "repeated-group",
          table: "sample.<b>",
        }),
      };

      expect(
        service.renderComparison("Repeated facts in fixture", {
          gone: [copy],
          new: [zip, region, suspect({ ...phones.candidate }), other],
        }),
      ).toBe(`## Repeated facts in fixture

A table repeats a fact when the same thing is written in many rows. This compares the tables with the report recorded last. A confirmed finding holds in every row tested, or the database keeps it so. An almost true one fails in a few rows. A suspected one is a guess that no rows have settled.

### New

The recorded report does not have these, or only suspected them.

#### \`sample.visits\`

Confirmed:

- \`zip → city, region\`: \`city\` and \`region\` follow from \`zip\`, so \`city\` repeats 90 times and \`region\` repeats 12,000 times.

Suspected:

- \`phones\` may hold several values in one cell.

#### \`sample.<b>\`

Suspected:

- \`a|b\`, \`@someone\` and \`\` \`c d \`\` may hold one list, spread over columns.

### Gone

The recorded report has these, and they are no longer there. Any count is the recorded one.

#### \`sample.visits\`

Confirmed:

- \`label\` matches \`label\` of the row of \`sample.notes\` that \`note_id\` leads to.
`);
    });

    it("leaves out the part that has nothing", () => {
      const section = service.renderComparison("Repeated facts", {
        gone: [zip],
        new: [],
      });

      expect(section).toContain("### Gone");
      expect(section).not.toContain("### New");
    });
  });
});
