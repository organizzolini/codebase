import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { Token } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { stubPage } from "../../../../../testing/literature/page-stubs";
import { createRepositoryMock } from "../../../../../testing/mocks";
import { PaginationService } from "../../../pagination/pagination.service";

import { TokensService } from "./tokens.service";

describe(TokensService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TokensService, {
      mocks: [PaginationService],
      providers: [
        {
          provide: getRepositoryToken(Token),
          useValue: createRepositoryMock<Token>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(TokensService);
  });

  it("lists the tokens of a line in order", async () => {
    expect.hasAssertions();

    const token = Object.assign(new Token(), { id: "token-1", index: 1 });
    const repository = createRepositoryMock<Token>();
    stubPage(repository, [token]);
    const service = new TokensService(
      repository,
      new PaginationService(new GraphqlServerService()),
    );

    const tokens = await service.listTokensForLineConnection("line-1", {
      first: 1,
    });

    expect(tokens.edges).toHaveLength(1);
    expect(tokens.edges[0]?.node).toBe(token);
  });
});
