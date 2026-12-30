import { Injectable } from "@nestjs/common";

import { renderEntitiesGeneratedEdges } from "../../render-entities.constants";

import { classChain } from "./render-entities-records.utilities";

import type {
  GraphEntity,
  GraphGeneratedEdge,
} from "../../render-entities.types";

/** Resolves the generated edge record of an entity or a class it extends. */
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
}
