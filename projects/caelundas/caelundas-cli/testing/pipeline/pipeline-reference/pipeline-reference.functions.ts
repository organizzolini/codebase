import _ from "lodash";
import { describe, expect, it } from "vitest";

import { inputSchema } from "../../../src/modules/input/input.constants";
import {
  assertReferenceEvents,
  loadReferenceFixture,
} from "../../reference/reference-fixtures.utilities";
import { PIPELINE_TEST_TIMEOUT_MILLISECONDS } from "../pipeline-window.constants";
import { runPipelineWindow } from "../pipeline-window.functions";

import { detectorFamiliesFor } from "./reference-families/reference-families.utilities";
import { referenceFixtureNames } from "./reference-fixture-names.constants";

import type { DetectorFamily } from "../../../src/modules/perfective/perfective.types";
import type { ReferenceFixture } from "../../reference/reference-fixtures.types";

/**
 * Registers one reference case per fixture in one shard of the list, so tests spread across cores. Fixtures of one window stay together and share its sweep; each shard takes every `shards`-th window.
 */
export function describeReferenceShard(shard: number, shards: number): void {
  const windows = groupByWindow(referenceFixtureNames).filter(
    (_fixtures, index) => index % shards === shard,
  );

  describe.each(
    windows.flatMap((fixtures) =>
      fixtures.map((fixture) => ({ fixture, fixtures, name: fixture.name })),
    ),
  )("reference fixture $name", ({ fixture, fixtures }) => {
    it(
      `agrees with ${fixture.source.name}`,
      { timeout: PIPELINE_TEST_TIMEOUT_MILLISECONDS },
      async () => {
        expect.hasAssertions();

        const { events } = await runPipelineWindow(fixture.window, {
          families: familiesFor(fixtures),
          spanFamilies: familiesFor(
            fixtures.filter((shared) => expectsSpans(shared)),
          ),
        });

        assertReferenceEvents(events, fixture);
      },
    );
  });
}

/**
 * Whether a fixture expects a span: one with an end, or one that began before
 * the window. The rest are instants, which the perfective pass alone finds.
 */
function expectsSpans({ events, window }: ReferenceFixture): boolean {
  const { start } = inputSchema.parse(window);

  return events.some(
    (event) => event.end !== undefined || start.isAfter(event.start),
  );
}

/** The detector families any of the fixtures needs. */
function familiesFor(
  fixtures: readonly ReferenceFixture[],
): Set<DetectorFamily> {
  return new Set(
    fixtures.flatMap((fixture) => [...detectorFamiliesFor(fixture)]),
  );
}

/** The named fixtures, grouped by the window they sweep, in the list's order. */
function groupByWindow(names: readonly string[]): ReferenceFixture[][] {
  return Object.values(
    _.groupBy(
      names.map((name) => loadReferenceFixture(name)),
      ({ window }) => JSON.stringify(window),
    ),
  );
}
