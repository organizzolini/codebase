import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlContainerService } from "./postgresql-container.service";
import { startPostgresContainer } from "./postgresql-container.utilities";

import type { StartedPostgresContainer } from "./postgresql-container.types";

// 🎭 Mocks

vi.mock("./postgresql-container.utilities", () => ({
  startPostgresContainer: vi.fn<typeof startPostgresContainer>(),
}));

// 🧪 Tests

describe(PostgresqlContainerService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresqlContainerService);

    expect(instance).toBeInstanceOf(PostgresqlContainerService);
  });

  it("starts a container for the project's migrations", async () => {
    const container = createMock<StartedPostgresContainer>();
    vi.mocked(startPostgresContainer).mockResolvedValue(container);
    const { instance } = await buildTestingModule(PostgresqlContainerService);
    const options = { migrations: [], project: "meanderaw" };

    await expect(instance.start(options)).resolves.toBe(container);
    expect(startPostgresContainer).toHaveBeenCalledExactlyOnceWith(options);
  });
});
