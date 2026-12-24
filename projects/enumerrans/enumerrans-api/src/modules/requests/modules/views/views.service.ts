import { Injectable } from "@nestjs/common";

import { VIEWS } from "./views.constants";

import type { ViewEntity } from "./views.entities";
import type { GraphQLData } from "@codebase/interface";

/**
 * Lists the preset views, kept as code constants.
 */
@Injectable()
export class ViewsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Every view, in menu order. */
  public list(): GraphQLData<ViewEntity>[] {
    return VIEWS.map(({ name, note, query, slug }) => ({
      grouping: [...query.grouping.levels],
      name,
      note,
      selecting: query.selecting
        ? { attributes: [...query.selecting.attributes] }
        : null,
      slug,
      sorting: query.sorting ? [...query.sorting.levels] : null,
    }));
  }
}
