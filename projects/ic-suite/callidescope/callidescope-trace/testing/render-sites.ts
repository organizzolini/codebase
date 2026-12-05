import {
  buildFixtureProgram,
  buildFixtureServices,
  collectFixtureCallables,
} from "./programs";

import type { CallableCollection } from "../src/modules/callables/callables.types";
import type { RenderSitesService } from "../src/modules/render-sites/render-sites.service";
import type { RenderTemplate } from "@callidescope/core";

const JSX_DECLARATIONS = `
  declare namespace JSX {
    interface Element {}
    interface IntrinsicElements { [elementName: string]: unknown; }
  }
`;

/** Builds a project fixture and collects one component through the public service. */
export function collectRenderTemplate(args: {
  readonly additionalFiles?: Record<string, string>;
  readonly displayName: string;
  readonly service: RenderSitesService;
  readonly source: string;
}): {
  readonly collection: CallableCollection;
  readonly template: RenderTemplate | undefined;
} {
  const projectProgram = buildFixtureProgram({
    "packages/example/src/components.tsx": args.source,
    "packages/example/src/jsx.d.ts": JSX_DECLARATIONS,
    ...args.additionalFiles,
  });
  const fixtureServices = buildFixtureServices({ projectProgram });
  const collection = collectFixtureCallables({
    projectProgram,
    services: fixtureServices,
  });
  const callable = [...collection.byId.values()].find(
    (candidate) => candidate.node.displayName === args.displayName,
  );

  if (callable === undefined) {
    throw new Error(`Missing callable ${args.displayName} in fixture`);
  }

  return {
    collection,
    template: args.service.collectTemplate({ callable, collection }),
  };
}
