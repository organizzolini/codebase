import { Inject, Injectable } from "@nestjs/common";

import {
  Meander,
  MeanderTag,
  PATTERN_DEFINITIONS,
  Tag,
  TagTree,
  View,
} from "@codebase/meanderaw-db";

import { UnknownTagError } from "../../../tags/tags.constants";
import { TagsService } from "../../../tags/tags.service";

import { PATTERN_VIEW_CONDITION } from "./patterns.constants";

import type { PatternLinking } from "./patterns.types";
import type { PatternDefinition } from "@codebase/meanderaw-db";
import type { EntityManager, EntityTarget, ObjectLiteral } from "typeorm";

/**
 * Links each meander to the named patterns, in SQL over the links already stored, and stores their views, all from `PATTERN_DEFINITIONS`.
 */
@Injectable()
export class PatternsService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(TagsService)
    private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Per rule slug, the tag's own id and, for a number, its values' ids. */
  private async coveringIds(
    manager: EntityManager,
  ): Promise<PatternLinking["covering"]> {
    const rows = await manager.query<{ id: string; slug: string }[]>(
      `SELECT tag.slug, tree.descendant_id AS id
       FROM ${this.table(manager, Tag)} AS tag
       INNER JOIN ${this.table(manager, TagTree)} AS tree ON tree.ancestor_id = tag.id
       WHERE tag.slug = ANY($1)`,
      [PATTERN_DEFINITIONS.flatMap(({ rules }) => rules.map(({ tag }) => tag))],
    );
    const ids = new Map<string, string[]>();

    for (const { id, slug } of rows) {
      ids.set(slug, [...(ids.get(slug) ?? []), id]);
    }

    return ids;
  }

  /**
   * Makes one pattern's tag link exactly the meanders holding all its rules, writing only the links that differ.
   */
  private async link(
    manager: EntityManager,
    definition: PatternDefinition,
    { covering, tagId }: PatternLinking,
  ): Promise<void> {
    const links = this.table(manager, MeanderTag);
    const conditions = definition.rules.map(
      ({ negated }, index) =>
        `${negated === true ? "NOT " : ""}EXISTS (
           SELECT 1 FROM ${links} AS held
           WHERE held.meander_number = meander.number
             AND held.tag_id = ANY($${index + 2}::bigint[])
         )`,
    );

    await manager.query(
      `WITH matched AS MATERIALIZED (
         SELECT meander.number FROM ${this.table(manager, Meander)} AS meander
         WHERE ${conditions.join(" AND ")}
       ), removed AS (
         DELETE FROM ${links} AS stale
         WHERE stale.tag_id = $1
           AND NOT EXISTS (SELECT 1 FROM matched WHERE matched.number = stale.meander_number)
       )
       INSERT INTO ${links} (meander_number, tag_id)
       SELECT number, $1::bigint FROM matched
       ON CONFLICT DO NOTHING`,
      [tagId, ...definition.rules.map(({ tag }) => covering.get(tag) ?? [])],
    );
  }

  /** An entity's table, as SQL names it. */
  private table(
    manager: EntityManager,
    entity: EntityTarget<ObjectLiteral>,
  ): string {
    return manager.getRepository(entity).metadata.tablePath;
  }

  /** Makes `views` hold one view per definition, filtering on its tag. */
  private async writeViews(manager: EntityManager): Promise<void> {
    await manager.query(
      `DELETE FROM ${this.table(manager, View)} WHERE slug <> ALL($1)`,
      [PATTERN_DEFINITIONS.map(({ slug }) => slug)],
    );
    await manager.upsert(
      View,
      PATTERN_DEFINITIONS.map(({ name, note, slug }, rank) => ({
        name,
        note,
        query: {
          filtering: {
            root: {
              condition: { ...PATTERN_VIEW_CONDITION, values: [slug] },
            },
          },
        },
        rank,
        slug,
      })),
      { conflictPaths: ["slug"], skipUpdateIfNoValuesChanged: true },
    );
  }

  // 🌎 Public Methods

  // A rerun changes nothing, but it still marks the tables changed, so the
  // next refresh copies them to DuckLake again.
  /**
   * Syncs tags and trees, drops dangling links, and rewrites pattern links
   * and views, in the caller's transaction.
   */
  public async refreshTagsAndPatterns(manager: EntityManager): Promise<void> {
    const ids = await this.tagsService.sync(manager);
    const links = this.table(manager, MeanderTag);

    await manager.query(
      `DELETE FROM ${links} AS link
       WHERE NOT EXISTS (
         SELECT 1 FROM ${this.table(manager, Tag)} AS tag WHERE tag.id = link.tag_id
       )`,
    );
    // A draw's own rows have no statistics until analyzed, and plans need them.
    await manager.query(`ANALYZE ${this.table(manager, Meander)}, ${links}`);
    const covering = await this.coveringIds(manager);

    for (const definition of PATTERN_DEFINITIONS) {
      const tagId = ids.get(definition.slug);
      if (tagId === undefined) throw new UnknownTagError(definition.slug);

      await this.link(manager, definition, { covering, tagId });
    }

    await this.writeViews(manager);
  }
}
