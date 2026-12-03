import { getEntityManagerToken } from "@nestjs/typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { GroupableService } from "./groupable.service";

const query = vi.fn<(sql: string) => Promise<unknown[]>>();

describe(GroupableService, () => {
  let service: GroupableService;

  beforeEach(async () => {
    query.mockReset();
    ({ instance: service } = await buildTestingModule(GroupableService, {
      providers: [{ provide: getEntityManagerToken(), useValue: { query } }],
    }));
  });

  it("reads no flag when there is nothing to clean", async () => {
    await expect(service.sanitize(undefined)).resolves.toStrictEqual({
      colorBy: null,
      levels: undefined,
    });
    await expect(service.sanitize(null, null)).resolves.toStrictEqual({
      colorBy: null,
      levels: null,
    });
    expect(query).not.toHaveBeenCalled();
  });

  it("drops silently what the flag keeps out of the levels and the color", async () => {
    query.mockResolvedValue([{ id: "no-group" }]);

    await expect(
      service.sanitize(
        [
          { field: "tag:root", parent: "no-group" },
          { field: "tag:root", parent: "kept" },
        ],
        { field: "tag:root", parent: "no-group" },
      ),
    ).resolves.toStrictEqual({
      colorBy: null,
      levels: [{ field: "tag:root", parent: "kept" }],
    });
  });
});
