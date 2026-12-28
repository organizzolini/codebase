import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ARABIC_FIXTURES_AIN_TO_LAM } from "../../../../../../../../../testing/letters/arabic-ain-to-lam";
import { ARABIC_FIXTURES_MEEM_TO_YEH } from "../../../../../../../../../testing/letters/arabic-meem-to-yeh";
import { LATIN_FIXTURES } from "../../../../../../../../../testing/letters/latin";
import { OTHER_FIXTURES } from "../../../../../../../../../testing/letters/other";
import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesModule } from "../../../../submatrix-utilities.module";
import { LetterUtilitiesService } from "../../letter-utilities.service";
import { LETTER_ORIENTATION_NAMES } from "../../letter.constants";

import { LetterAttributesService } from "./letter-attributes.service";

import type {
  AttributeEvaluator,
  SubmatrixWindow,
} from "../../../../../../attributes.types";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/** Every letter's drawn fixtures. */
const FIXTURES = [
  ...ARABIC_FIXTURES_AIN_TO_LAM,
  ...ARABIC_FIXTURES_MEEM_TO_YEH,
  ...LATIN_FIXTURES,
  ...OTHER_FIXTURES,
];

/** What the service is built with. */
const MODULE_OPTIONS: TestingModuleOptions = {
  imports: [CodeModule, MatrixModule, SubmatrixUtilitiesModule],
  providers: [AttributeContextService, LetterUtilitiesService],
};

describe(LetterAttributesService, () => {
  let contextService: AttributeContextService;
  let service: LetterAttributesService;

  /** The span of a fixture's inked points, in lattice points. */
  const inkedWindow = (fixture: string): SubmatrixWindow => {
    const inked = contextService
      .create(fixture)
      .matrix.flatMap((points, row) =>
        points.flatMap((point, column) =>
          Object.values(point).includes(true) ? [{ column, row }] : [],
        ),
      );

    return {
      columns: new Set(inked.map(({ column }) => column)).size,
      rows: new Set(inked.map(({ row }) => row)).size,
    };
  };

  beforeAll(async () => {
    const built = await buildTestingModule(
      LetterAttributesService,
      MODULE_OPTIONS,
    );

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      LetterAttributesService,
      MODULE_OPTIONS,
    );

    expect(instance).toBeInstanceOf(LetterAttributesService);
  });

  it("keys all sixteen orientations of every letter the fixtures draw", () => {
    expect(
      service.evaluators.map(({ metadata }) => metadata.key).toSorted(),
    ).toStrictEqual(
      FIXTURES.flatMap(({ prefix, script }) =>
        LETTER_ORIENTATION_NAMES.map(
          (name) => `${prefix}${name}${script}Count`,
        ),
      ).toSorted(),
    );
  });

  describe.each(FIXTURES)(
    "$prefix $script",
    ({ aliases, orientations, prefix, script }) => {
      let evaluators: ReadonlyMap<string, AttributeEvaluator<number>>;

      /** The orientation names whose descriptions mention `text`. */
      const namesDescribing = (text: string): string[] =>
        LETTER_ORIENTATION_NAMES.filter((name) =>
          evaluators.get(name)?.metadata.description.includes(text),
        );

      beforeAll(() => {
        evaluators = new Map(
          LETTER_ORIENTATION_NAMES.flatMap((name) =>
            service.evaluators
              .filter(
                ({ metadata }) =>
                  metadata.key === `${prefix}${name}${script}Count`,
              )
              .map((evaluator) => [name, evaluator] as const),
          ),
        );
      });

      it("draws every orientation name in exactly one fixture", () => {
        expect(
          Object.values(orientations)
            .flatMap((names) => names.split(" "))
            .toSorted(),
        ).toStrictEqual(LETTER_ORIENTATION_NAMES.toSorted());
      });

      it.each(Object.entries(orientations))(
        "counts %s once under each of %s and under no other name",
        (fixture, names) => {
          const context = contextService.create(fixture);

          expect(
            LETTER_ORIENTATION_NAMES.map((name) => [
              name,
              evaluators.get(name)?.compute(context),
            ]),
          ).toStrictEqual(
            LETTER_ORIENTATION_NAMES.map((name) => [
              name,
              names.split(" ").includes(name) ? 1 : 0,
            ]),
          );
        },
      );

      it.each(Object.entries(orientations))(
        "sizes the window to the ink of %s for each of %s",
        (fixture, names) => {
          expect(
            names
              .split(" ")
              .map((name) => evaluators.get(name)?.metadata.submatrix),
          ).toStrictEqual(names.split(" ").map(() => inkedWindow(fixture)));
        },
      );

      it("lists each alias on exactly the names drawing the ink it reads as", () => {
        expect(
          aliases.map(([alias]) => [alias, namesDescribing(alias).join(" ")]),
        ).toStrictEqual(aliases);
      });

      it("lists an alias on no name but those its fixtures give", () => {
        const aliased = new Set(
          aliases.flatMap(([, names]) => names.split(" ")),
        );

        expect(namesDescribing("Also reads as")).toStrictEqual(
          LETTER_ORIENTATION_NAMES.filter((name) => aliased.has(name)),
        );
      });
    },
  );
});
