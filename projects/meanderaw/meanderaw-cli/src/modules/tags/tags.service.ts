import { Inject, Injectable } from "@nestjs/common";
import _ from "lodash";
import { In } from "typeorm";

import {
  MeanderTag,
  refreshTagTrees,
  Tag,
  TAG_EDGE_ENTITY,
} from "@codebase/meanderaw-db";

import {
  PATTERNS_SLUG,
  ROWS_SLUG,
} from "./modules/tag-definitions/tag-definitions.constants";
import { TagDefinitionsService } from "./modules/tag-definitions/tag-definitions.service";
import { TAG_WRITE_CHUNK_SIZE, UnknownTagError } from "./tags.constants";

import type { TagDefinition } from "./modules/tag-definitions/tag-definitions.types";
import type {
  TagEdgeRow,
  TagFields,
  TaggableMeander,
  TagIds,
} from "./tags.types";
import type { EntityManager } from "typeorm";

/**
 * Writes the tags into the stored `tags` graph, and says which of them a meander links to.
 */
@Injectable()
export class TagsService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(TagDefinitionsService)
    private readonly definitionsService: TagDefinitionsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The edge each definition with a parent stands for. */
  private edges(
    ids: TagIds,
    definitions: readonly TagDefinition[],
  ): TagEdgeRow[] {
    return definitions.flatMap(({ parentSlug, slug }) =>
      parentSlug === null
        ? []
        : [
            {
              sourceNode: this.id(ids, parentSlug),
              targetNode: this.id(ids, slug),
            },
          ],
    );
  }

  /** The columns a definition sets, so a rerun can compare and update them. */
  private fields(definition: TagDefinition): TagFields {
    const { documentationUrl, formula, kind, name, note, path, slug, value } =
      definition;

    return {
      documentationUrl,
      formula,
      isDefaultGroup: slug === PATTERNS_SLUG,
      isFilterable: true,
      isGroupable: kind === "group" || kind === "number",
      isRequired: slug === ROWS_SLUG,
      isSelectable: true,
      isSortable: kind === "number",
      key: path,
      name,
      note,
      slug,
      value,
    };
  }

  /** Inserts edges in chunks. */
  private async insertEdges(
    manager: EntityManager,
    edges: readonly TagEdgeRow[],
  ): Promise<void> {
    for (const chunk of _.chunk(edges, TAG_WRITE_CHUNK_SIZE)) {
      await manager.getRepository<TagEdgeRow>(TAG_EDGE_ENTITY).insert(chunk);
    }
  }

  /** Saves new tags, then records the ids the database gave them. */
  private async insertTags(
    manager: EntityManager,
    ids: TagIds,
    definitions: readonly TagDefinition[],
  ): Promise<void> {
    for (const chunk of _.chunk(definitions, TAG_WRITE_CHUNK_SIZE)) {
      await manager.insert(
        Tag,
        chunk.map((definition) => this.fields(definition)),
      );
      const saved = await manager.findBy(Tag, {
        slug: In(chunk.map(({ slug }) => slug)),
      });

      for (const { id, slug } of saved) ids.set(slug, id);
    }
  }

  /** Makes `tag_edges` hold exactly the edges the definitions stand for. */
  private async syncEdges(
    manager: EntityManager,
    ids: TagIds,
    definitions: readonly TagDefinition[],
  ): Promise<void> {
    const repository = manager.getRepository<TagEdgeRow>(TAG_EDGE_ENTITY);
    const key = ({ sourceNode, targetNode }: TagEdgeRow): string =>
      `${sourceNode}:${targetNode}`;
    // Raw bigint ids come back as strings.
    const rows = await repository.find();
    const stored = rows.map((edge) => ({
      sourceNode: Number(edge.sourceNode),
      targetNode: Number(edge.targetNode),
    }));
    const wanted = this.edges(ids, definitions);

    for (const edge of _.differenceBy(stored, wanted, key)) {
      await repository.delete(edge);
    }
    await this.insertEdges(manager, _.differenceBy(wanted, stored, key));
  }

  /** Makes `tags` hold exactly the definitions, and returns their ids. */
  private async syncTags(
    manager: EntityManager,
    stored: readonly Tag[],
    definitions: readonly TagDefinition[],
  ): Promise<TagIds> {
    const slugs = new Set(definitions.map(({ slug }) => slug));
    const [kept, removed] = _.partition(stored, ({ slug }) => slugs.has(slug));
    const ids: TagIds = new Map(kept.map(({ id, slug }) => [slug, id]));

    // Their edges cascade, and their links do not.
    for (const chunk of _.chunk(removed, TAG_WRITE_CHUNK_SIZE)) {
      const gone = chunk.map(({ id }) => id);
      await manager
        .getRepository(MeanderTag)
        .delete({ tagId: In<number>(gone) });
      await manager.delete(Tag, gone);
    }
    await this.updateTags(manager, kept, definitions);
    await this.insertTags(
      manager,
      ids,
      definitions.filter(({ slug }) => !ids.has(slug)),
    );

    return ids;
  }

  /** Rewrites each stored tag whose definition now says otherwise. */
  private async updateTags(
    manager: EntityManager,
    stored: readonly Tag[],
    definitions: readonly TagDefinition[],
  ): Promise<void> {
    const tags = new Map(stored.map((tag) => [tag.slug, tag]));

    for (const definition of definitions) {
      const tag = tags.get(definition.slug);
      if (tag === undefined) continue;

      const fields = this.fields(definition);

      if (!_.isMatch(tag, fields)) await manager.update(Tag, tag.id, fields);
    }
  }

  /** Every definition, and one for each stored value of a number still defined. */
  private wanted(stored: readonly Tag[]): TagDefinition[] {
    const wanted = [...this.definitionsService.definitions()];

    for (const { slug } of stored) {
      const value = this.definitionsService.valueDefinition(slug);
      if (value !== undefined) wanted.push(value);
    }

    return wanted;
  }

  // 🌎 Public Methods

  /**
   * Inserts the value tags among `slugs` that `ids` lacks, and records their ids there. Call `refreshTrees` after the last call, before committing.
   */
  public async addValues(
    manager: EntityManager,
    ids: TagIds,
    slugs: readonly string[],
  ): Promise<void> {
    const values = [...new Set(slugs)]
      .filter((slug) => !ids.has(slug))
      .map((slug) => {
        const value = this.definitionsService.valueDefinition(slug);
        if (value === undefined) throw new UnknownTagError(slug);

        return value;
      });

    if (values.length === 0) return;

    await this.insertTags(manager, ids, values);
    await this.insertEdges(manager, this.edges(ids, values));
  }

  /** A tag's id; throws for a slug that has none. */
  public id(ids: TagIds, slug: string): number {
    const id = ids.get(slug);

    if (id === undefined) throw new UnknownTagError(slug);

    return id;
  }

  /** Rebuilds `tag_trees` from the edges, in the caller's transaction. */
  public async refreshTrees(manager: EntityManager): Promise<void> {
    await refreshTagTrees(manager);
  }

  /**
   * Makes the graph hold every attribute, keeping stored values and ids, in the
   * caller's transaction. Links are the caller's.
   */
  public async sync(manager: EntityManager): Promise<TagIds> {
    const stored = await manager.getRepository(Tag).find();
    const definitions = this.wanted(stored);
    const ids = await this.syncTags(manager, stored, definitions);
    await this.syncEdges(manager, ids, definitions);
    await refreshTagTrees(manager);

    return ids;
  }

  /**
   * The slugs a meander links to: its rows, its columns, and each attribute or value it holds.
   */
  public toSlugs(meander: TaggableMeander): string[] {
    return Object.entries({
      columns: meander.columns,
      rows: meander.rows,
      ...meander.attributes,
    }).flatMap(
      ([key, value]) => this.definitionsService.linkSlug(key, value) ?? [],
    );
  }
}
