import { LevelDocument } from "../../../../graphql/generated/operations";
import {
  FILTER_PAGE_SIZE,
  MAX_FILTER_PAGES,
} from "../../numbers-page.constants";
import { queryApi } from "../../numbers-page.utilities";

import type { QueryCatalogOption } from "@codebase/presentation";

// 🌎 Public Functions

/**
 * Every filter of a group, read a page at a time from the API's level of that
 * group until the total is reached.
 */
export async function readGroupFilters(
  group: string,
): Promise<QueryCatalogOption[]> {
  const filters: QueryCatalogOption[] = [];
  let page = 1;
  let total: number;

  do {
    const { level } = await queryApi(LevelDocument, {
      query: {
        grouping: { levels: [group] },
        pagination: { page, size: FILTER_PAGE_SIZE },
      },
    });

    filters.push(
      ...level.headings.map((heading) => ({
        name: heading.name,
        note: heading.note ?? undefined,
        slug: toFilterSlug(group, heading.filter),
      })),
    );
    total = level.pageInfo.total;
    page += 1;
  } while (filters.length < total && page <= MAX_FILTER_PAGES);

  if (filters.length < total) {
    throw new Error(`The group ${group} holds more filters than can be read.`);
  }

  return filters;
}

/**
 * The slug of a filter from its `group/slug` reference, throwing for a
 * reference that is not one of the group.
 */
export function toFilterSlug(group: string, reference: string): string {
  const separator = reference.indexOf("/");

  if (separator < 1 || reference.slice(0, separator) !== group) {
    throw new Error(`The filter ${reference} is not one of ${group}.`);
  }

  return reference.slice(separator + 1);
}

// 🔏 Private Functions
