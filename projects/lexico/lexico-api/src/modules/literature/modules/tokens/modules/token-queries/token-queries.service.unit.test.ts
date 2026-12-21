import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { Token } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { stubPage } from "../../../../../../../testing/literature/page-stubs";
import { createRepositoryMock } from "../../../../../../../testing/mocks";
import { PaginationService } from "../../../../../pagination/pagination.service";

import { TokenQueriesService } from "./token-queries.service";

describe(TokenQueriesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TokenQueriesService, {
      mocks: [PaginationService],
      providers: [
        {
          provide: getRepositoryToken(Token),
          useValue: createRepositoryMock<Token>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(TokenQueriesService);
  });

  it("pages the tokens of a line in index order", async () => {
    expect.hasAssertions();

    const token = Object.assign(new Token(), { id: "token-1", index: 0 });
    const repository = createRepositoryMock<Token>();
    stubPage(repository, [token]);
    const service = new TokenQueriesService(
      repository,
      new PaginationService(new GraphqlServerService()),
    );

    const connection = await service.listTokensForLineConnection("line-1", {
      first: 1,
    });

    expect(connection.edges).toHaveLength(1);
    expect(connection.edges[0]?.node).toBe(token);
  });
});
