import { Injectable } from "@nestjs/common";

import {
  FIELDS,
  GROUPS,
  MEASURES,
  METRICS,
  OEIS_SEQUENCES,
  TAGS,
} from "@codebase/enumerunt-core";
import {
  Group,
  Measure,
  Metric,
  MetricExpression,
  OeisSequence,
  Tag,
} from "@codebase/enumerunt-db";
import { LoggerService } from "@codebase/observability";

import { allExpressionNodes } from "../../ingest.utilities";

import type { CatalogIds } from "../../ingest.types";
import type { EntityManager } from "typeorm";

/**
 * Upserts the catalog by slug, and metric expressions by path, so a rerun keeps
 * every id. The edges and joins hold no ids anything else keeps, so they are rewritten.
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
    table: "groups" | "measures" | "metrics" | "tags",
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
   * Upserts every expression node by its path, parents before operands, then
   * removes the nodes no metric names any more. Returns each node's id by path.
   */
  private async writeExpressions(
    manager: EntityManager,
    measures: ReadonlyMap<string, string>,
  ): Promise<Map<string, string>> {
    const tree = manager.getTreeRepository(MetricExpression);
    const found = await tree.find();
    const existing = new Map(found.map((node) => [node.path, node]));
    const wanted = allExpressionNodes();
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

  /** Upserts the groups, then rewrites their edges and OEIS joins from their fields. */
  private async writeGroups(
    manager: EntityManager,
    tags: ReadonlyMap<string, string>,
  ): Promise<Map<string, string>> {
    await manager.upsert(
      Group,
      GROUPS.map((group) => ({
        field: FIELDS.find(({ slug }) => slug === group.field)?.column ?? null,
        isFilterable: group.isFilterable,
        isGroupable: group.isGroupable,
        isSelectable: group.isSelectable,
        isSortable: group.isSortable,
        kind: group.kind,
        name: group.name,
        note: group.note,
        rank: group.rank,
        slug: group.slug,
        tagId: group.tag === undefined ? null : this.requireId(tags, group.tag),
        width: group.width ?? null,
      })),
      ["slug"],
    );
    const groups = await this.idsBySlug(manager, "groups");

    const coarser = GROUPS.flatMap((group) =>
      group.coarser === undefined
        ? []
        : [
            {
              coarser: this.requireId(groups, group.coarser),
              finer: this.requireId(groups, group.slug),
            },
          ],
    );
    await manager.query("delete from group_edges");
    await manager.query(
      "insert into group_edges (source_node, target_node) select * from unnest($1::uuid[], $2::uuid[])",
      [
        coarser.map(({ finer }) => finer),
        coarser.map(({ coarser: target }) => target),
      ],
    );

    const fieldJoins = GROUPS.flatMap((group) => {
      const field = FIELDS.find(({ slug }) => slug === group.field);

      return (field?.oeis ?? []).map((oeis) => ({
        groupId: this.requireId(groups, group.slug),
        oeis,
      }));
    });
    await manager.query("delete from group_oeis_sequences");
    await manager.query(
      "insert into group_oeis_sequences (group_id, oeis_sequence_id) select * from unnest($1::uuid[], $2::text[])",
      [
        fieldJoins.map(({ groupId }) => groupId),
        fieldJoins.map(({ oeis }) => oeis),
      ],
    );

    return groups;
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

  /** Upserts the tags, then rewrites their edges and OEIS joins. */
  private async writeTags(
    manager: EntityManager,
  ): Promise<Map<string, string>> {
    await manager.upsert(
      Tag,
      TAGS.map(({ name, note, rank, slug }) => ({ name, note, rank, slug })),
      ["slug"],
    );
    const tags = await this.idsBySlug(manager, "tags");

    const edges = TAGS.flatMap((tag) =>
      tag.parents.map((parent) => ({
        child: this.requireId(tags, tag.slug),
        parent: this.requireId(tags, parent),
      })),
    );
    await manager.query("delete from tag_edges");
    await manager.query(
      "insert into tag_edges (source_node, target_node) select * from unnest($1::uuid[], $2::uuid[])",
      [edges.map(({ parent }) => parent), edges.map(({ child }) => child)],
    );

    const joins = TAGS.flatMap((tag) =>
      tag.oeis.map((oeis) => ({ oeis, tagId: this.requireId(tags, tag.slug) })),
    );
    await manager.query("delete from tag_oeis_sequences");
    await manager.query(
      "insert into tag_oeis_sequences (tag_id, oeis_sequence_id) select * from unnest($1::uuid[], $2::text[])",
      [joins.map(({ tagId }) => tagId), joins.map(({ oeis }) => oeis)],
    );

    return tags;
  }

  // 🌎 Public Methods

  /** Writes the catalog through `manager` and returns the ids the filters need. */
  async write(manager: EntityManager): Promise<CatalogIds> {
    await this.writeOeis(manager);
    const tags = await this.writeTags(manager);
    const groups = await this.writeGroups(manager, tags);
    await this.writeMeasures(manager);
    await this.writeMetrics(manager, await this.idsBySlug(manager, "measures"));

    return { groups, tags };
  }
}
