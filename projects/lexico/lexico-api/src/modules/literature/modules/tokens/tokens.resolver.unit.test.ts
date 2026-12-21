import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { GraphqlServerService, PageInfo } from "@codebase/interface";
import { Token } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createLiteratureMapper } from "../../../../../testing/mappers";
import { LiteratureMappingService } from "../literature-mapping/literature-mapping.service";

import { TokensArguments } from "./modules/token-queries/token-queries.entities";
import { TokensResolver } from "./tokens.resolver";
import { TokensService } from "./tokens.service";

describe(TokensResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TokensResolver, {
      mocks: [LiteratureMappingService, TokensService],
      providers: [GraphqlServerService],
    });

    expect(instance).toBeInstanceOf(TokensResolver);
  });

  it("returns a paginated connection for tokens", async () => {
    expect.hasAssertions();

    const token = new Token();
    token.id = "token-1";

    const mockService = createMock<TokensService>({
      listTokensForLineConnection: vi
        .fn<TokensService["listTokensForLineConnection"]>()
        .mockResolvedValue({
          edges: [{ cursor: "to", node: token }],
          pageInfo: Object.assign(new PageInfo(), {
            endCursor: "to",
            hasNextPage: false,
            hasPreviousPage: false,
            startCursor: "to",
          }),
          totalCount: 1,
        }),
    });

    const tokensResolver = new TokensResolver(
      mockService,
      createLiteratureMapper(),
      new GraphqlServerService(),
    );

    await expect(
      tokensResolver.tokens(
        Object.assign(new TokensArguments(), {
          after: "cursor-1",
          before: "cursor-0",
          first: 10,
          last: 5,
          lineId: "line-1",
        }),
      ),
    ).resolves.toMatchObject({
      edges: [{ node: token }],
      totalCount: 1,
    });
  });
});
