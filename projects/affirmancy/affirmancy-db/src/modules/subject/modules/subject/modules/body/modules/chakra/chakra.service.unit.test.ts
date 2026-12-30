import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SubjectService } from "../../../../../../subject.service";

import { ChakraService } from "./chakra.service";

const moduleOptions = { mocks: [SubjectService] };

describe(ChakraService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ChakraService, moduleOptions);

    expect(instance).toBeInstanceOf(ChakraService);
  });
});
