import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { TagMetadataModule } from "./tag-metadata.module";
import { TagMetadataService } from "./tag-metadata.service";

describe(TagMetadataModule, () => {
  it("provides its service", () => {
    expectModuleProvides(TagMetadataModule, TagMetadataService);
  });

  it("exports its service", () => {
    expectModuleExports(TagMetadataModule, TagMetadataService);
  });
});
