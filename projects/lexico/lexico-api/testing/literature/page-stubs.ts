import { vi } from "vitest";

import type { PageReadRow } from "../../src/modules/pagination/pagination.types";
import type { Repository } from "typeorm";

/** Stubs a repository so its next connection holds exactly these entities. */
export function stubPage<Entity extends { id: string }>(
  repository: Repository<Entity>,
  entities: Entity[],
): ReturnType<Repository<Entity>["createQueryBuilder"]> {
  const builder = repository.createQueryBuilder();
  vi.mocked(builder.getQuery).mockReturnValue("SELECT filtered");
  vi.mocked(builder.getParameters).mockReturnValue({});
  stubPageStatement(builder, entities);
  vi.mocked(repository.find).mockResolvedValue(entities);
  vi.mocked(repository.findBy).mockResolvedValue(entities);
  return builder;
}

/**
 * Stubs a builder so the page statement it runs reads back exactly these
 * entities, every one counted and none past the page.
 */
export function stubPageStatement(
  builder: object,
  entities: readonly { id: string }[],
): void {
  Object.defineProperty(builder, "dataSource", {
    configurable: true,
    value: {
      driver: {
        escapeQueryWithParameters: (sql: string): [string, unknown[]] => [
          sql,
          [],
        ],
      },
      query: vi.fn<() => Promise<PageReadRow[]>>().mockResolvedValue([
        {
          after: null,
          before: null,
          hasRowBefore: false,
          totalCount: entities.length,
          window: entities.map((entity, key) => ({ id: entity.id, key })),
        },
      ]),
    },
  });
}
