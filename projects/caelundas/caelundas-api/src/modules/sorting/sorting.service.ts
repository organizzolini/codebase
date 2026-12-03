import { Inject, Injectable } from "@nestjs/common";

import { TagsService } from "../tags/tags.service";

import type { Facet, FacetRow } from "../tags/tags.types";

/**
 * Reads the isSortable flag: it offers the tags the Sort strip may order by
 * as sort facets.
 */
@Injectable()
export class SortingService {
  // 🏗 Dependency Injection

  constructor(@Inject(TagsService) private readonly tagsService: TagsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * The sort facets: the tag roots the flag offers, with the tags beneath them.
   */
  public facets(rows: readonly FacetRow[]): Facet[] {
    return this.tagsService.offer(rows, "sort", (row) => row.is_sortable);
  }
}
