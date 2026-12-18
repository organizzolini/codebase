import { Injectable } from "@nestjs/common";

import { generatedEdgeOf } from "./render-entities-generated.utilities";

import type {
  GraphEntity,
  GraphGeneratedEdge,
} from "../../render-entities.types";

/** Looks up the generated edge entity registered for a `@Graph` or `@DirectedAcyclicGraph` class. */
@Injectable()
export class RenderEntitiesGeneratedService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Returns the generated edge record for `entity`, or `undefined` when hand-written. */
  generatedEdge(entity: GraphEntity): GraphGeneratedEdge | undefined {
    return generatedEdgeOf(entity);
  }
}
