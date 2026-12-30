import path from "node:path";

import { describe, expect, it } from "vitest";

import { INTEGRATION_TEST_TIMEOUT_MILLISECONDS } from "../../../../../../../testing/fixtures/fixture-persistence";
import { useRenderCommand } from "../../../../../../../testing/scenarios/render/render-command";

/** The district, place, and path entity files. */
const OWNED_GLOB = path.join(
  import.meta.dirname,
  "../../../../../../../testing/fixtures/graphs/owned/*.entities.ts",
);

/** The tables the entities map to, created per test. */
const STATEMENTS = [
  "DROP TABLE IF EXISTS district_paths, districts, places",
  "CREATE TABLE districts (code text PRIMARY KEY, name text NOT NULL)",
  "CREATE TABLE places (number integer PRIMARY KEY, title text NOT NULL)",
  "CREATE TABLE district_paths (district_code text NOT NULL REFERENCES districts (code) ON DELETE CASCADE, source_place integer NOT NULL REFERENCES places (number) ON DELETE CASCADE, target_place integer NOT NULL REFERENCES places (number) ON DELETE CASCADE, PRIMARY KEY (district_code, source_place, target_place))",
  "INSERT INTO districts (code, name) VALUES ('N', 'North district'), ('S', 'South district')",
  "INSERT INTO places (number, title) VALUES (1, 'Alpha'), (2, 'Beta'), (3, 'Gamma'), (4, 'Delta'), (5, 'Epsilon')",
  "INSERT INTO district_paths (district_code, source_place, target_place) VALUES ('N', 1, 2), ('N', 2, 3), ('S', 4, 5)",
];

describe("render-graph-data, over a hand-written edge entity with an owner column", () => {
  const { runRender } = useRenderCommand("render-graph-data", STATEMENTS);

  it(
    "titles each neighborhood with its owner's label and each node with its own",
    async () => {
      const result = await runRender(["--entities", OWNED_GLOB]);

      expect(result.exitCode).toBe(0);
      expect(result.stdout).toContain('subgraph nb0["North district"]');
      expect(result.stdout).toContain('n0["Alpha"]');
      expect(result.stdout).toContain('subgraph nb1["South district"]');
      expect(result.stderr).toBe("");
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );
});
