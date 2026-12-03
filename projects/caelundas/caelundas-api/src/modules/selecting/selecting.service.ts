import { Inject, Injectable } from "@nestjs/common";

import { TagsService } from "../tags/tags.service";

import type { Facet, FacetRow } from "../tags/tags.types";

/**
 * Reads the isSelectable flag: it offers the tags the Select strip may show
 * as select facets.
 */
@Injectable()
export class SelectingService {
  // 🏗 Dependency Injection

  constructor(@Inject(TagsService) private readonly tagsService: TagsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * The select facets: the tag roots the flag offers, with the tags beneath them.
   */
  public facets(rows: readonly FacetRow[]): Facet[] {
    return this.tagsService.offer(rows, "select", (row) => row.is_selectable);
  }
}
