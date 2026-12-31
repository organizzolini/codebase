import {
  buildFixtureProgram,
  buildFixtureServices,
  collectFixtureCallables,
} from "./programs";

import type { CallableCollection } from "../src/modules/callables/callables.types";
import type {
  ReactNode,
  ReactTemplate,
} from "../src/modules/callidescope/modules/graph/graph.types";
import type { ComponentTemplatesService } from "../src/modules/callidescope/modules/graph/modules/component-templates/component-templates.service";
import type { ReactNodeKind } from "@callidescope/interface";

const JSX_DECLARATIONS = `
  declare namespace JSX {
    interface Element {}
    interface IntrinsicElements { [elementName: string]: unknown; }
  }
`;

/** One JSX node: a component points at its own name unless told otherwise. */
export function buildReactNode(
  kind: ReactNodeKind,
  tagName: string,
  children: readonly ReactNode[] = [],
  targetId = kind === "component" ? tagName : undefined,
): ReactNode {
  return {
    children,
    kind,
    location: { column: 1, filePath: `src/${tagName}.tsx`, line: 1 },
    tagName,
    targetId,
  };
}

/** The templates of components, each by its roots and its children slot. */
export function buildReactTemplates(
  templates: Readonly<
    Record<string, { roots?: readonly ReactNode[]; slot?: "root" | ReactNode }>
  >,
): Map<string, ReactTemplate> {
  return new Map(
    Object.entries(templates).map(([componentId, { roots = [], slot }]) => [
      componentId,
      { childrenSlot: slot, componentId, roots },
    ]),
  );
}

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
  const fixtureServices = buildFixtureServices();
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

/** Collects every component's template from one source file, by component name. */
export function collectComponentTemplates(args: {
  readonly displayName: string;
  readonly service: ComponentTemplatesService;
  readonly source: string;
}): {
  readonly rootId: string;
  readonly templates: Map<string, ReactTemplate>;
} {
  const { collection, template } = collectComponentTemplate(args);

  if (template === undefined) {
    throw new Error(`${args.displayName} renders no template`);
  }

  const templates = [...collection.byId.values()].flatMap(
    (callable) => args.service.collectTemplate({ callable, collection }) ?? [],
  );

  return {
    rootId: template.componentId,
    templates: new Map(templates.map((each) => [each.componentId, each])),
  };
}
