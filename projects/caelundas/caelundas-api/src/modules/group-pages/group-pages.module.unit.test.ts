import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { GroupPagesModule } from "./group-pages.module";
import { GroupPagesResolver } from "./group-pages.resolver";
import { GroupPagesService } from "./group-pages.service";
import { GroupingExtrasModule } from "./modules/grouping-extras/grouping-extras.module";

describe(GroupPagesModule, () => {
  it("provides its resolver and service", () => {
    expectModuleProvides(
      GroupPagesModule,
      GroupPagesResolver,
      GroupPagesService,
    );
  });

  it("imports the module that counts what a group shows", () => {
    expectModuleImports(GroupPagesModule, GroupingExtrasModule);
  });

  it("exports its service", () => {
    expectModuleExports(GroupPagesModule, GroupPagesService);
  });
});
