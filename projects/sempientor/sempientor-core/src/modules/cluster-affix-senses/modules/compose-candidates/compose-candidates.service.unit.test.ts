import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  BASES_SQL,
  CANDIDATES_SQL,
  OCCUPANCIES_SQL,
  OCCUPANCY_COUNTS_SQL,
  PARTS_SQL,
  SENSES_SQL,
  SURVEY_SQL,
} from "./compose-candidates.constants";
import { ComposeCandidatesService } from "./compose-candidates.service";

import type {
  AffixSenseProfile,
  Base,
  ComposeCandidatesInput,
} from "./compose-candidates.types";
import type { EntityManager } from "typeorm";

/** What the service wrote: each form with its parts. */
interface Written {
  readonly forms: string[];
  readonly parts: Map<
    string,
    { morphemeId: string; position: number; senseId: null | string }[]
  >;
}

/** The columns of the parts the service wrote. */
interface WrittenColumns {
  readonly ids: string[];
  readonly morphemeIds: string[];
  readonly positions: number[];
  readonly senseIds: (null | string)[];
}

/** Runs the service over canned rows and returns what it wrote to the survey. */
async function compose(
  profiles: readonly AffixSenseProfile[],
  bases: readonly Base[],
  input: ComposeCandidatesInput = {},
): Promise<Written> {
  const forms: string[] = [];
  const identifiers = new Map<string, string>();
  const rows: Record<string, unknown[]> = {
    [BASES_SQL]: [...bases],
    [OCCUPANCIES_SQL]: [],
    [OCCUPANCY_COUNTS_SQL]: [{ gap: 0, occupied: 0 }],
    [SENSES_SQL]: [...profiles],
    [SURVEY_SQL]: [{ id: "survey" }],
  };
  const written: WrittenColumns = {
    ids: [],
    morphemeIds: [],
    positions: [],
    senseIds: [],
  };
  const manager = createMock<EntityManager>();

  manager.query.mockImplementation(
    async (sql: string, parameters?: unknown) => {
      // The database answers on a later tick.
      await Promise.resolve();

      const values: unknown[] = Array.isArray(parameters) ? parameters : [];

      if (sql === CANDIDATES_SQL) {
        const batch = values[1] as string[];

        forms.push(...batch);

        return batch.map((form) => {
          const id = `id-${form}`;

          identifiers.set(id, form);

          return { form, id };
        });
      }

      if (sql === PARTS_SQL) {
        const [ids, positions, morphemeIds, senseIds] = values as [
          string[],
          number[],
          string[],
          (null | string)[],
        ];

        written.ids.push(...ids);
        written.positions.push(...positions);
        written.morphemeIds.push(...morphemeIds);
        written.senseIds.push(...senseIds);

        return [];
      }

      return rows[sql] ?? [];
    },
  );

  const dataSource = createMock<DataSource>();

  dataSource.transaction.mockImplementation(async (...args: unknown[]) =>
    (args[0] as (entities: EntityManager) => Promise<unknown>)(manager),
  );

  await new ComposeCandidatesService(dataSource).composeCandidates(input);

  const { ids, morphemeIds, positions, senseIds } = written;
  const parts: Written["parts"] = new Map();

  for (const [index, id] of ids.entries()) {
    const form = identifiers.get(id) ?? id;

    parts.set(form, [
      ...(parts.get(form) ?? []),
      {
        morphemeId: morphemeIds[index] ?? "",
        position: positions[index] ?? 0,
        senseId: senseIds[index] ?? null,
      },
    ]);
  }

  return { forms, parts };
}

/** A suffix sense that selects verbs and makes nouns, with the given overrides. */
function profileOf(overrides: Partial<AffixSenseProfile>): AffixSenseProfile {
  return {
    form: "er",
    kind: "suffix",
    morphemeId: "affix",
    position: 0,
    produces: ["noun"],
    selects: ["verb"],
    senseId: "sense",
    weight: 1,
    ...overrides,
  };
}

describe(ComposeCandidatesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComposeCandidatesService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(ComposeCandidatesService);
  });

  describe("joining an affix to a base", () => {
    /** The one form a suffix or prefix sense derives from a single base. */
    async function joined(
      affix: string,
      kind: "prefix" | "suffix",
      base: string,
    ): Promise<string[]> {
      const { forms } = await compose(
        [profileOf({ form: affix, kind })],
        [{ form: base, morphemeId: base }],
      );

      return forms;
    }

    it.each([
      ["un", "kind", "unkind"],
      ["dis", "ease", "disease"],
    ])("puts the prefix %s before %s unchanged", async (affix, base, form) => {
      await expect(joined(affix, "prefix", base)).resolves.toStrictEqual([
        form,
      ]);
    });

    it.each([
      ["er", "sing", "singer"],
      ["ness", "kind", "kindness"],
    ])("concatenates the suffix %s to %s", async (affix, base, form) => {
      await expect(joined(affix, "suffix", base)).resolves.toStrictEqual([
        form,
      ]);
    });

    it.each([
      ["al", "describe", "describal"],
      ["ing", "make", "making"],
    ])(
      "drops a silent e before the vowel-initial suffix %s: %s",
      async (affix, base, form) => {
        await expect(joined(affix, "suffix", base)).resolves.toStrictEqual([
          form,
        ]);
      },
    );

    it.each([
      ["ly", "love", "lovely"],
      ["able", "agree", "agreeable"],
      ["ing", "be", "being"],
    ])(
      "keeps the e before a consonant, after a vowel, or in a short base: %s + %s",
      async (affix, base, form) => {
        await expect(joined(affix, "suffix", base)).resolves.toStrictEqual([
          form,
        ]);
      },
    );

    it.each([
      ["er", "happy", "happier"],
      ["ing", "carry", "carrying"],
      ["er", "play", "player"],
    ])(
      "turns a y after a consonant into i unless the suffix starts with i: %s + %s",
      async (affix, base, form) => {
        await expect(joined(affix, "suffix", base)).resolves.toStrictEqual([
          form,
        ]);
      },
    );
  });

  describe("deriving from roots", () => {
    it("lists the base then the affix for a suffix, with the sense on the affix", async () => {
      const { parts } = await compose(
        [profileOf({})],
        [{ form: "sing", morphemeId: "base" }],
      );

      expect([...parts]).toStrictEqual([
        [
          "singer",
          [
            { morphemeId: "base", position: 0, senseId: null },
            { morphemeId: "affix", position: 1, senseId: "sense" },
          ],
        ],
      ]);
    });

    it("lists the affix then the base for a prefix", async () => {
      const { forms, parts } = await compose(
        [profileOf({ form: "un", kind: "prefix" })],
        [{ form: "kind", morphemeId: "base" }],
      );

      expect(forms).toStrictEqual(["unkind"]);
      expect(
        parts.get("unkind")?.map(({ morphemeId }) => morphemeId),
      ).toStrictEqual(["affix", "base"]);
    });

    it("refuses an affix kind that does not attach by concatenation", async () => {
      await expect(
        compose(
          [profileOf({ kind: "infix" })],
          [{ form: "kind", morphemeId: "base" }],
        ),
      ).rejects.toThrow("Unsupported affix kind: infix");
    });

    it("keeps the first base when two bases spell one form", async () => {
      const { forms, parts } = await compose(
        [profileOf({})],
        [
          { form: "sing", morphemeId: "first" },
          { form: "sing", morphemeId: "second" },
        ],
      );

      expect(forms).toStrictEqual(["singer"]);
      expect(parts.get("singer")?.[0]?.morphemeId).toBe("first");
    });
  });

  describe("stacking on composed forms", () => {
    const depthTwo = { maximumDepth: 2 };
    const un = profileOf({
      form: "un",
      kind: "prefix",
      morphemeId: "un-id",
      produces: ["adj"],
      selects: ["adj"],
      senseId: "un-sense",
    });
    const er = profileOf({
      morphemeId: "er-id",
      produces: ["noun"],
      selects: ["adj"],
      senseId: "er-sense",
    });

    it("adds a suffix after the last part and takes its part of speech", async () => {
      const { forms, parts } = await compose(
        [un, er],
        [{ form: "kind", morphemeId: "kind-id" }],
        depthTwo,
      );

      expect(forms).toStrictEqual(["unkind", "kinder", "ununkind", "unkinder"]);
      expect(parts.get("unkinder")).toStrictEqual([
        { morphemeId: "un-id", position: 0, senseId: "un-sense" },
        { morphemeId: "kind-id", position: 1, senseId: null },
        { morphemeId: "er-id", position: 2, senseId: "er-sense" },
      ]);
    });

    it("adds a prefix before the first part and moves the rest along", async () => {
      const re = profileOf({
        form: "re",
        kind: "prefix",
        morphemeId: "re-id",
        produces: ["adj"],
        selects: ["adj"],
        senseId: "re-sense",
      });
      const { parts } = await compose(
        [un, re],
        [{ form: "kind", morphemeId: "kind-id" }],
        depthTwo,
      );

      expect(
        parts
          .get("reunkind")
          ?.map(({ morphemeId, position }) => [morphemeId, position]),
      ).toStrictEqual([
        ["re-id", 0],
        ["un-id", 1],
        ["kind-id", 2],
      ]);
    });

    it("keeps the first of two bases that spell one form", async () => {
      const { forms } = await compose(
        [un, er],
        [
          { form: "kind", morphemeId: "first" },
          { form: "kind", morphemeId: "second" },
        ],
        depthTwo,
      );

      expect(forms.filter((form) => form === "unkinder")).toHaveLength(1);
    });
  });
});
