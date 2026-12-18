import { Injectable } from "@nestjs/common";

import { renderEntitiesGeneratedEdges } from "../../render-entities.constants";

import { classChain } from "./render-entities-records.utilities";

import type {
  GraphEntity,
  GraphGeneratedEdge,
} from "../../render-entities.types";

/** Resolves generated edge records and expands generated graph entities up the class chain. */
@Injectable()
export class RenderEntitiesGeneratedService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Returns the generated edge record for `entity` or a base class, or `undefined` when hand-written. */
  generatedEdge(entity: GraphEntity): GraphGeneratedEdge | undefined {
    for (const target of classChain(entity)) {
      const generated = renderEntitiesGeneratedEdges.get(target);
      if (generated !== undefined) return generated;
    }
    return undefined;
  }

  /** Returns `entities` plus the edge, node, and graph entities each generated edge adds, once each. */
  withGeneratedEdges(entities: readonly GraphEntity[]): GraphEntity[] {
    const listed = new Set(entities);
    const added: GraphEntity[] = [];
    for (const entity of entities) {
      const generated = this.generatedEdge(entity);
      if (generated === undefined) continue;
      for (const extra of [generated.edge, generated.nodes, generated.graph]) {
        if (listed.has(extra)) continue;
        listed.add(extra);
        added.push(extra);
      }
    }
    return [...entities, ...added];
  }
}
