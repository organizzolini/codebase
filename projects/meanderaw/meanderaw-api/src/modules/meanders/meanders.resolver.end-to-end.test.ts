import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { CodeService, DrawingService } from "@codebase/meanderaw-core";
import { Meander } from "@codebase/meanderaw-db";

import { linkMeander, saveAttributes } from "../../../testing/attribute-seed";
import { GOLDEN_DOT_SVG, GOLDEN_SVG } from "../../../testing/golden-svg";
import {
  DATABASE_TIMEOUT_MILLISECONDS,
  startMeanderawApplication,
  takeOverIngest,
} from "../../../testing/meanderaw-application";
import { MeandersQueryModule } from "../meanders-query/meanders-query.module";

import type { MeanderawApplication } from "../../../testing/meanderaw-application";

/** Two meanders: one of lines, one with bare points. */
const MEANDERS = [
  { code: "01x01y5", columns: 1, rows: 1 },
  { code: "01x04y0003", columns: 1, rows: 4 },
];

const answerSchema = z.object({
  meanders: z.object({
    meanders: z.array(
      z.object({
        code: z.string(),
        columns: z.number(),
        rows: z.number(),
        svg: z.string().optional(),
      }),
    ),
  }),
});

describe("meanders resolver end-to-end suite", () => {
  let application: MeanderawApplication;

  /** The meanders, with what `fields` asks of each. */
  const draw = async (
    fields: string,
  ): Promise<{
    errors: string[];
    meanders: z.infer<typeof answerSchema>["meanders"]["meanders"];
  }> => {
    const { data, errors } = await application.query(
      `query ($query: QueryInput!) { meanders(query: $query) { meanders { code columns rows ${fields} } } }`,
      {
        query: {
          filtering: {
            root: {
              condition: { field: "rows", operator: "ANY", values: [] },
            },
          },
          pagination: { page: 1, size: 10 },
        },
      },
    );

    return {
      errors: errors?.map(({ message }) => message) ?? [],
      meanders: errors ? [] : answerSchema.parse(data).meanders.meanders,
    };
  };

  const drawings = (): DrawingService =>
    application.database.module.get(DrawingService, { strict: false });

  const codes = (): CodeService =>
    application.database.module.get(CodeService, { strict: false });

  beforeAll(async () => {
    application = await startMeanderawApplication([MeandersQueryModule]);
    const { database } = application;
    const ingest = await takeOverIngest(database);
    await database.repository(Meander).save(
      MEANDERS.map((meander) => ({
        ...meander,
        isHardcoded: true,
        lattice: "0",
        repeats: 1,
        symmetricalCodes: [],
      })),
    );
    const ids = await saveAttributes(database, [
      {
        isFilterRequired: true,
        slug: "rows",
        values: [
          { slug: "rows-1", value: 1 },
          { slug: "rows-4", value: 4 },
        ],
      },
    ]);

    for (const { code, rows } of MEANDERS) {
      await linkMeander(database, ids, {
        code,
        slugs: [`rows-${String(rows)}`],
      });
    }

    await ingest();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  describe("svg", () => {
    it("matches the drawing core makes for the same Code, as the CLI draws it", async () => {
      expect.hasAssertions();

      const { errors, meanders } = await draw("svg");

      expect(errors).toStrictEqual([]);
      expect(meanders).toHaveLength(2);

      for (const { code, columns, rows, svg } of meanders) {
        expect(svg).toBe(drawings().render(codes().parse(code, rows, columns)));
      }

      expect(meanders.map(({ svg }) => svg)).toStrictEqual([
        GOLDEN_SVG,
        GOLDEN_DOT_SVG,
      ]);
    });

    it("draws a bare point as a filled square, not as a zero-length stroke", () => {
      const svg = drawings().render(codes().parse("01x04y0003", 4, 1));

      expect(svg).toBe(GOLDEN_DOT_SVG);
      expect(svg).not.toMatch(/M([\d.]+) [\d.]+H\1[M"]/u);
    });

    it("repeats the tile as many times as asked, as wide as that many tiles", async () => {
      expect.hasAssertions();

      const { errors, meanders } = await draw("svg(repeats: 6)");
      const [first] = meanders;
      const one = codes().parse(first?.code ?? "", first?.rows, first?.columns);

      expect(errors).toStrictEqual([]);
      expect(first?.svg).toBe(drawings().render({ ...one, repeats: 6 }));
      expect(first?.svg).not.toBe(drawings().render(one));
    });

    it("takes from 1 to 24 repeats", async () => {
      expect.hasAssertions();

      await expect(draw("svg(repeats: 24)")).resolves.toHaveProperty(
        "errors",
        [],
      );
      await expect(draw("svg(repeats: 25)")).resolves.toHaveProperty(
        "errors.0",
        expect.stringContaining("from 1 to 24"),
      );
    });

    it("renders nothing when the query leaves svg out", async () => {
      expect.hasAssertions();

      const render = vi.spyOn(drawings(), "render");

      await draw("");

      expect(render).not.toHaveBeenCalled();

      await draw("svg");

      expect(render).toHaveBeenCalledTimes(2);

      render.mockRestore();
    });
  });
});
