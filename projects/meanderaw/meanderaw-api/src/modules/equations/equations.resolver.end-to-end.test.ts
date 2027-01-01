import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { Attribute, AttributeExpression } from "@codebase/meanderaw-db";

import { saveAttributes } from "../../../testing/attribute-seed";
import {
  DATABASE_TIMEOUT_MILLISECONDS,
  startMeanderawApplication,
  takeOverIngest,
} from "../../../testing/meanderaw-application";

import { EquationsModule } from "./equations.module";

import type { MeanderawApplication } from "../../../testing/meanderaw-application";

const QUERY = `query ($attribute: String!) {
  equation(attribute: $attribute) { parts { attribute text } }
}`;

/** Serves the `equation` query over HTTP from a migrated Postgres and its copies. */
describe("equations resolver end-to-end suite", () => {
  let application: MeanderawApplication;

  beforeAll(async () => {
    application = await startMeanderawApplication([EquationsModule]);
    const { database } = application;
    const ingest = await takeOverIngest(database);
    const ids = await saveAttributes(database, [
      { name: "Dot Count", slug: "dot-count", values: [], valueType: "number" },
      { slug: "pattern", values: [{ name: "Snake", slug: "snake" }] },
    ]);
    const nodes = database.dataSource.getTreeRepository(AttributeExpression);
    const parent = await nodes.save({
      kind: "operator",
      operator: "equal",
      position: 0,
    });
    await nodes.save({ kind: "number", parent, position: 1, value: 0 });
    await nodes.save({
      attributeId: ids.get("dot-count") ?? null,
      kind: "attribute",
      parent,
      position: 0,
    });
    await database
      .repository(Attribute)
      .update({ slug: "snake" }, { expressionId: parent.id });
    await ingest();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  });

  it("writes a stored tree, its operands in order", async () => {
    expect.hasAssertions();
    await expect(
      application.query(QUERY, { attribute: "snake" }),
    ).resolves.toStrictEqual({
      data: {
        equation: [
          {
            parts: [
              { attribute: "dot-count", text: "Dot Count" },
              { attribute: null, text: " = " },
              { attribute: null, text: "0" },
            ],
          },
        ],
      },
    });
  });

  it("answers null for a measured attribute and for one it does not have", async () => {
    expect.hasAssertions();

    for (const attribute of ["dot-count", "missing"]) {
      await expect(
        application.query(QUERY, { attribute }),
      ).resolves.toStrictEqual({ data: { equation: null } });
    }
  });
});
