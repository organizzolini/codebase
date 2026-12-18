import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createSeedCatalog,
  seedMetrics,
} from "../../../../../testing/metrics/metric-catalog";

import type { MetricsRow } from "../metrics-rows/metrics-rows.types";
import type { MetricsTreeSource } from "./metrics-tree.types";

const ROOT = "0199b1a0-0000-7000-8000-000000000002";
const METRICS = seedMetrics(createSeedCatalog(), "events", "median-duration");

/** A row for a tag group, the optional parts defaulted. */
function row(parts: Partial<MetricsRow> & { id: string }): MetricsRow {
  return {
    key: null,
    label: "",
    parentId: "",
    path: null,
    rank: null,
    slot: 0,
    values: [1, 60],
    ...parts,
  };
}

/** A source for the tree, the optional parts defaulted. */
function source(
  rows: MetricsRow[][],
  rest: Partial<MetricsTreeSource> = {},
): MetricsTreeSource {
  return {
    children: [],
    compare: false,
    levels: [{ field: `tag:${ROOT}`, tags: [] }],
    metrics: METRICS,
    rows,
    ...rest,
  };
}

import { MetricsTreeService } from "./metrics-tree.service";

describe(MetricsTreeService, () => {
  const service = new MetricsTreeService();

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MetricsTreeService);

    expect(instance).toBeInstanceOf(MetricsTreeService);
  });

  describe("event metrics utilities", () => {
    describe("toMetricValues", () => {
      it("reads each metric in the order asked, with nothing previous unless comparing", () => {
        expect.hasAssertions();

        expect(
          service.toMetricValues(METRICS, {
            compare: false,
            current: [3, null],
            previous: [1, 2],
          }),
        ).toStrictEqual([
          { metric: "events", previous: null, value: 3 },
          { metric: "median-duration", previous: null, value: null },
        ]);
      });

      it("reads a slot with no row as zero counts and no other value", () => {
        expect.hasAssertions();

        expect(
          service.toMetricValues(METRICS, {
            compare: true,
            current: undefined,
            previous: undefined,
          }),
        ).toStrictEqual([
          { metric: "events", previous: 0, value: 0 },
          { metric: "median-duration", previous: null, value: null },
        ]);
      });

      it("sets what each slot measured", () => {
        expect.hasAssertions();

        expect(
          service.toMetricValues(METRICS, {
            compare: true,
            current: [3],
            previous: [1, 90],
          }),
        ).toStrictEqual([
          { metric: "events", previous: 1, value: 3 },
          { metric: "median-duration", previous: 90, value: null },
        ]);
      });
    });

    describe("buildMetricTree", () => {
      it("hangs each child group beneath its host as a preview a level below it", () => {
        expect.hasAssertions();

        const [host] = service.buildMetricTree(
          source([[row({ id: "/0:a", key: "a", label: "A" })]], {
            children: [
              row({
                id: "ignored",
                key: "b",
                label: "B",
                parentId: "/0:a",
                path: "Planet / A / B",
                rank: "00000:A / 00001:B",
                values: [4, 9],
              }),
            ],
          }),
        );

        expect(host?.isPreview).toBe(false);
        expect(host?.children).toStrictEqual([
          expect.objectContaining({
            children: [],
            id: "/0:a/1:b",
            isPreview: true,
            key: "b",
            label: "B",
            level: 1,
            rank: "00000:A / 00001:B",
          }),
        ]);
      });

      it("sets a child's previous values from the previous days's row, and leaves out a child with no host", () => {
        expect.hasAssertions();

        const [host] = service.buildMetricTree(
          source([[row({ id: "/0:a", key: "a", label: "A", slot: 1 })]], {
            children: [
              row({
                id: "x",
                key: "b",
                label: "B",
                parentId: "/0:a",
                slot: 1,
              }),
              row({ id: "y", key: "c", label: "C", parentId: "/0:missing" }),
            ],
            compare: true,
          }),
        );

        expect(host?.children).toHaveLength(1);
        expect(host?.children[0]?.values[0]).toStrictEqual({
          metric: "events",
          previous: 1,
          value: 0,
        });
      });

      it("nests each level's groups beneath their parent", () => {
        expect.hasAssertions();

        const tree = service.buildMetricTree(
          source(
            [
              [
                row({
                  id: "/0:a",
                  key: "a",
                  label: "A",
                  path: "Planet / A",
                  rank: "00000:A",
                }),
              ],
              [
                row({
                  id: "/0:a/1:2026-03",
                  key: "2026-03",
                  label: "March 2026",
                  parentId: "/0:a",
                }),
              ],
            ],
            {
              levels: [
                { field: `tag:${ROOT}`, tags: [] },
                { field: "month", tags: [] },
              ],
            },
          ),
        );

        expect(tree).toHaveLength(1);
        expect(tree[0]).toMatchObject({
          id: "/0:a",
          label: "A",
          level: 0,
          path: "Planet / A",
        });
        expect(tree[0]?.children[0]).toMatchObject({
          key: "2026-03",
          label: "March 2026",
          level: 1,
          rank: "2026-03",
        });
      });

      it("holds the group of events with no key last", () => {
        expect.hasAssertions();

        const tree = service.buildMetricTree(
          source(
            [
              [
                row({ id: "/0:", key: null, label: "No Planet" }),
                row({
                  id: "/0:a",
                  key: "a",
                  label: "A",
                  path: "Planet / A",
                  rank: "00000:A",
                }),
              ],
            ],
            { levels: [{ field: `tag:${ROOT}`, tags: [] }] },
          ),
        );

        expect(tree.map(({ label }) => label)).toStrictEqual([
          "A",
          "No Planet",
        ]);
        expect(tree[1]).toMatchObject({ key: null, rank: null });
      });

      it("orders a tag by its rank, a duration by its bucket and a tag without a rank by its path", () => {
        expect.hasAssertions();

        const tags = service.buildMetricTree(
          source([
            [
              row({
                id: "1",
                key: "x",
                label: "Harmonic 10",
                path: "P / Harmonic 10",
                rank: "00000:Harmonic 10",
              }),
              row({
                id: "2",
                key: "y",
                label: "Harmonic 2",
                path: "P / Harmonic 2",
                rank: "00000:Harmonic 2",
              }),
              row({ id: "3", key: "z", label: "Z", path: "P / A" }),
            ],
          ]),
        );
        const durations = service.buildMetricTree(
          source(
            [
              [
                row({ id: "1", key: "duration_days" }),
                row({ id: "2", key: "duration_instant" }),
                row({ id: "3", key: "duration_minutes" }),
                row({ id: "4", key: "duration_strange" }),
              ],
            ],
            { levels: [{ field: "duration", tags: [] }] },
          ),
        );
        const pickedDurations = service.buildMetricTree(
          source(
            [
              [
                row({ id: "1", key: "duration_days" }),
                row({ id: "2", key: "duration_instant" }),
                row({ id: "3", key: "duration_hours" }),
              ],
            ],
            {
              levels: [
                {
                  field: `tag:${ROOT}`,
                  tags: ["duration_days", "duration_instant", "duration_hours"],
                },
              ],
            },
          ),
        );

        expect(tags.map(({ id }) => id)).toStrictEqual(["2", "1", "3"]);
        expect(durations.map(({ key, rank }) => [key, rank])).toStrictEqual([
          ["duration_strange", "-1"],
          ["duration_instant", "00"],
          ["duration_minutes", "01"],
          ["duration_days", "03"],
        ]);
        expect(
          pickedDurations.map(({ key, rank }) => [key, rank]),
        ).toStrictEqual([
          ["duration_instant", "00"],
          ["duration_hours", "02"],
          ["duration_days", "03"],
        ]);
      });

      it("orders a parent before its children and breaks a tie by key", () => {
        expect.hasAssertions();

        const tree = service.buildMetricTree(
          source([
            [
              row({
                id: "1",
                key: "b",
                label: "B",
                path: "P",
                rank: "00000:A / 00000:B",
              }),
              row({
                id: "2",
                key: "d",
                label: "D",
                path: "P",
                rank: "00000:A",
              }),
              row({
                id: "3",
                key: "c",
                label: "C",
                path: "P",
                rank: "00000:A",
              }),
              row({
                id: "4",
                key: "e",
                label: "E",
                path: "P",
                rank: "00000:A / 00000:A",
              }),
            ],
          ]),
        );

        expect(tree.map(({ key }) => key)).toStrictEqual(["c", "d", "e", "b"]);
      });

      it("returns a group of the previous days alone with empty values and its previous set", () => {
        expect.hasAssertions();

        const tree = service.buildMetricTree(
          source(
            [
              [
                row({
                  id: "/0:a",
                  key: "a",
                  label: "A",
                  path: "P",
                  rank: "a",
                }),
                row({
                  id: "/0:a",
                  key: "a",
                  label: "A",
                  path: "P",
                  rank: "a",
                  slot: 1,
                  values: [4, 30],
                }),
                row({
                  id: "/0:b",
                  key: "b",
                  label: "B",
                  path: "P",
                  rank: "b",
                  slot: 1,
                  values: [2, 10],
                }),
              ],
            ],
            { compare: true },
          ),
        );

        expect(tree[0]?.values).toStrictEqual([
          { metric: "events", previous: 4, value: 1 },
          { metric: "median-duration", previous: 30, value: 60 },
        ]);
        expect(tree[1]?.values).toStrictEqual([
          { metric: "events", previous: 2, value: 0 },
          { metric: "median-duration", previous: 10, value: null },
        ]);
      });

      it("holds a group without a known parent at the top", () => {
        expect.hasAssertions();

        const tree = service.buildMetricTree(
          source([
            [
              row({
                id: "/0:a/1:b",
                key: "b",
                label: "B",
                parentId: "/0:a",
                path: "P",
                rank: "b",
              }),
            ],
          ]),
        );

        expect(tree.map(({ id }) => id)).toStrictEqual(["/0:a/1:b"]);
      });
    });
  });
});
