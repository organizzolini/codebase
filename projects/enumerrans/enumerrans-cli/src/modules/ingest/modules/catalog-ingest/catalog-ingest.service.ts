import { Injectable } from "@nestjs/common";

import {
  MEASURES,
  METRICS,
  OEIS_SEQUENCES,
  TAGS,
} from "@codebase/enumerrans-core";
import {
  Measure,
  Metric,
  MetricExpression,
  OeisSequence,
  Tag,
} from "@codebase/enumerrans-db";
import { LoggerService } from "@codebase/observability";

import type { ExpressionNode, MetricSpec } from "./catalog-ingest.types";
import type { EntityManager } from "typeorm";

/**
 * Upserts the catalog by slug, and metric expressions by path, so a rerun keeps
 * every id. The edges and joins hold no ids anything else keeps, so they are rewritten.
 * A tag the catalog no longer names is deleted.
 */
@Injectable()
export class CatalogIngestService {
  // 🏗 Dependency Injection

  constructor(private readonly logger: LoggerService) {
    this.logger.setContext(CatalogIngestService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The id of each row of `table`, by slug. */
  private async idsBySlug(
    manager: EntityManager,
    table: "measures" | "metrics" | "tags",
  ): Promise<Map<string, string>> {
    const rows = await manager.query<{ id: string; slug: string }[]>(
      `select id::text as id, slug from ${table}`,
    );

    return new Map(rows.map(({ id, slug }) => [slug, id]));
  }

  /** The id a key maps to; a missing key means the catalog is inconsistent. */
  private requireId(ids: ReadonlyMap<string, string>, key: string): string {
    const id = ids.get(key);
    if (id === undefined) {
      throw new Error(`The catalog has no row for ${key}`);
    }

    return id;
  }

  /**
   * Deletes unnamed pairs, then inserts missing ones, so a pair that stays keeps
   * its row and a reversed edge passes the cycle trigger.
   */
  private async syncPairs(
    manager: EntityManager,
    options: {
      readonly columns: readonly [string, string];
      readonly pairs: readonly (readonly [string, string])[];
      readonly table: string;
      readonly types: readonly [string, string];
    },
  ): Promise<void> {
    const { columns, pairs, table, types } = options;
    const [left, right] = columns;
    const [leftType, rightType] = types;
    const leftValues = pairs.map(([first]) => first);
    const rightValues = pairs.map(([, second]) => second);

    await manager.query(
      `delete from ${table} where (${left}, ${right}) not in (select * from unnest($1::${leftType}[], $2::${rightType}[]))`,
      [leftValues, rightValues],
    );
    await manager.query(
      `insert into ${table} (${left}, ${right}) select * from unnest($1::${leftType}[], $2::${rightType}[]) on conflict (${left}, ${right}) do nothing`,
      [leftValues, rightValues],
    );
  }

  /**
   * Upserts every expression node by path, then removes the nodes no metric names.
   */
  private async writeExpressions(
    manager: EntityManager,
    measures: ReadonlyMap<string, string>,
  ): Promise<Map<string, string>> {
    const tree = manager.getTreeRepository(MetricExpression);
    const found = await tree.find();
    const existing = new Map(found.map((node) => [node.path, node]));
    const wanted = this.allExpressionNodes();
    const saved = new Map<string, MetricExpression>();

    for (const node of wanted) {
      const entity = Object.assign(
        existing.get(node.path) ?? new MetricExpression(),
        {
          kind: node.kind,
          measureId:
            node.measure === null
              ? null
              : this.requireId(measures, node.measure),
          operator: node.operator,
          parent: node.parentPath === null ? null : saved.get(node.parentPath),
          path: node.path,
          position: node.position,
        },
      );
      saved.set(node.path, await tree.save(entity));
    }

    const keep = new Set(wanted.map(({ path }) => path));
    const stale = [...existing.values()]
      .filter(({ path }) => !keep.has(path))
      .toSorted((a, b) => b.path.length - a.path.length);
    for (const node of stale) {
      await tree.remove(node);
    }

    return new Map([...saved].map(([path, node]) => [path, node.id]));
  }

  /** Upserts the measures by slug. */
  private async writeMeasures(manager: EntityManager): Promise<void> {
    await manager.upsert(
      Measure,
      MEASURES.map(
        ({ aggregate, expression, icon, name, note, rank, slug, unit }) => ({
          aggregate,
          expression,
          icon,
          name,
          note,
          rank,
          slug,
          unit,
        }),
      ),
      ["slug"],
    );
  }

  /** Upserts the metrics by slug, then points each at its expression root. */
  private async writeMetrics(
    manager: EntityManager,
    measures: ReadonlyMap<string, string>,
  ): Promise<void> {
    await manager.upsert(
      Metric,
      METRICS.map(({ icon, name, note, rank, slug, unit }) => ({
        icon,
        name,
        note,
        rank,
        slug,
        unit,
      })),
      ["slug"],
    );
    const metrics = await this.idsBySlug(manager, "metrics");
    const expressions = await this.writeExpressions(manager, measures);

    for (const metric of METRICS) {
      await manager.update(
        Metric,
        { id: this.requireId(metrics, metric.slug) },
        { expressionId: this.requireId(expressions, metric.slug) },
      );
    }
  }

  /** Upserts the OEIS sequences by their A-number. */
  private async writeOeis(manager: EntityManager): Promise<void> {
    await manager.upsert(
      OeisSequence,
      OEIS_SEQUENCES.map(({ id, name, note, rank }) => ({
        id,
        name,
        note,
        rank,
      })),
      ["id"],
    );
  }

  /**
   * Upserts the tags, deletes the retired ones, whose joins cascade, then
   * rewrites the edges and OEIS joins.
   */
  private async writeTags(
    manager: EntityManager,
  ): Promise<Map<string, string>> {
    await manager.upsert(
      Tag,
      // `parents` and `oeis` are written as their own rows below.
      TAGS.map(({ oeis: _oeis, parents: _parents, ...tag }) => tag),
      ["slug"],
    );
    await manager.query("delete from tags where slug <> all($1::text[])", [
      TAGS.map(({ slug }) => slug),
    ]);
    const tags = await this.idsBySlug(manager, "tags");

    const edges = TAGS.flatMap((tag) =>
      tag.parents.map((parent) => ({
        child: this.requireId(tags, tag.slug),
        parent: this.requireId(tags, parent),
      })),
    );
    await this.syncPairs(manager, {
      columns: ["source_node", "target_node"],
      pairs: edges.map(({ child, parent }) => [parent, child]),
      table: "tag_edges",
      types: ["uuid", "uuid"],
    });

    const joins = TAGS.flatMap((tag) =>
      tag.oeis.map((oeis) => ({ oeis, tagId: this.requireId(tags, tag.slug) })),
    );
    await this.syncPairs(manager, {
      columns: ["tag_id", "oeis_sequence_id"],
      pairs: joins.map(({ oeis, tagId }) => [tagId, oeis]),
      table: "tag_oeis_sequences",
      types: ["uuid", "text"],
    });

    return tags;
  }

  // 🌎 Public Methods

  /** Every metric's expression nodes, in the order they are written. */
  public allExpressionNodes(): ExpressionNode[] {
    return METRICS.flatMap((metric) => this.expressionNodesOf(metric));
  }

  /** Every node of a metric's expression, parents before their operands, with its path. */
  public expressionNodesOf(metric: MetricSpec): ExpressionNode[] {
    const nodes: ExpressionNode[] = [];
    const visit = (step: {
      readonly node: MetricSpec["expression"];
      readonly parentPath: null | string;
      readonly path: string;
      readonly position: number;
    }): void => {
      const { node, parentPath, path, position } = step;
      if (node.kind === "measure") {
        nodes.push({
          kind: "measure",
          measure: node.measure,
          operator: null,
          parentPath,
          path,
          position,
        });
        return;
      }

      nodes.push({
        kind: "operator",
        measure: null,
        operator: node.operator,
        parentPath,
        path,
        position,
      });
      node.operands.forEach((operand, index) => {
        visit({
          node: operand,
          parentPath: path,
          path: `${path}/${index}`,
          position: index,
        });
      });
    };
    visit({
      node: metric.expression,
      parentPath: null,
      path: metric.slug,
      position: 0,
    });

    return nodes;
  }

  /** Writes the catalog through `manager` and returns each tag's id by slug. */
  async write(manager: EntityManager): Promise<ReadonlyMap<string, string>> {
    await this.writeOeis(manager);
    const tags = await this.writeTags(manager);
    await this.writeMeasures(manager);
    await this.writeMetrics(manager, await this.idsBySlug(manager, "measures"));

    return tags;
  }
}
