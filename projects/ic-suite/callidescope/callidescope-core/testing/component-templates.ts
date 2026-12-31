import {
  buildFixtureProgram,
  buildFixtureServices,
  collectFixtureCallables,
} from "./programs";

import type { CallableCollection } from "../src/modules/callables/callables.types";
import type { ReactTemplate } from "../src/modules/callidescope/modules/graph/graph.types";
import type { ComponentTemplatesService } from "../src/modules/callidescope/modules/graph/modules/component-templates/component-templates.service";

const JSX_DECLARATIONS = `
  declare namespace JSX {
    interface Element {}
    interface IntrinsicElements { [elementName: string]: unknown; }
  }
`;

/** Builds a project fixture and collects one component through the public service. */
export function collectComponentTemplate(args: {
  readonly additionalFiles?: Record<string, string>;
  readonly displayName: string;
  readonly service: ComponentTemplatesService;
  readonly source: string;
}): {
  readonly collection: CallableCollection;
  readonly template: ReactTemplate | undefined;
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
