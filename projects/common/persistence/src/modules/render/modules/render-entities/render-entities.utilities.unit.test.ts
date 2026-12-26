import { describe, expect, it } from "vitest";

import { RenderEntitiesEdgeError } from "./render-entities.constants";
import {
  DirectedAcyclicGraph,
  getGraphEdgeMetadata,
  Graph,
  GraphLabel,
  GraphSource,
  GraphTarget,
  GraphWeight,
} from "./render-entities.utilities";

@DirectedAcyclicGraph()
@Graph()
class BothKindsEdge {
  @GraphSource()
  source!: string;

  @GraphTarget()
  target!: string;
}

@DirectedAcyclicGraph()
class DirectedAcyclicGraphEdge {
  @GraphSource()
  source!: string;

  @GraphTarget()
  target!: string;
}

@Graph()
class DirectedEdge {
  @GraphSource()
  source!: string;

  @GraphTarget()
  target!: string;
}

abstract class EndpointBase {
  @GraphSource()
  source!: string;

  @GraphTarget()
  target!: string;

  @GraphWeight()
  weight!: number;
}

@Graph({ directed: false })
class InheritingEdge extends EndpointBase {
  @GraphLabel()
  label!: string;
}

class InheritedKindEdge extends InheritingEdge {}

@DirectedAcyclicGraph()
class MissingSourceEdge {
  @GraphTarget()
  target!: string;
}

@Graph()
class MissingTargetEdge {
  @GraphSource()
  source!: string;
}

abstract class SourceBase {
  @GraphSource()
  source!: string;

  @GraphTarget()
  target!: string;
}

@DirectedAcyclicGraph()
class RedeclaredSourceEdge extends SourceBase {
  @GraphSource()
  override source = "";
}

@DirectedAcyclicGraph()
class RedeclaringSourceEdge extends SourceBase {
  @GraphSource()
  origin!: string;
}

@Graph()
class TwoLabelsEdge {
  @GraphLabel()
  name!: string;

  @GraphSource()
  source!: string;

  @GraphTarget()
  target!: string;

  @GraphLabel()
  title!: string;
}

@DirectedAcyclicGraph()
class TwoSourcesEdge {
  @GraphSource()
  origin!: string;

  @GraphSource()
  source!: string;

  @GraphTarget()
  target!: string;
}

@DirectedAcyclicGraph()
class TwoTargetsEdge {
  @GraphTarget()
  destination!: string;

  @GraphSource()
  source!: string;

  @GraphTarget()
  target!: string;
}

@Graph()
class TwoWeightsEdge {
  @GraphWeight()
  cost!: number;

  @GraphWeight()
  distance!: number;

  @GraphSource()
  source!: string;

  @GraphTarget()
  target!: string;
}

class UndecoratedEdge {
  @GraphSource()
  source!: string;

  @GraphTarget()
  target!: string;
}

@Graph({ directed: false })
class UndirectedEdge {
  @GraphSource()
  source!: string;

  @GraphTarget()
  target!: string;
}

@Graph()
class WeightedLabeledEdge {
  @GraphWeight()
  cost!: number;

  @GraphLabel()
  label!: string;

  @GraphSource()
  source!: string;

  @GraphTarget()
  target!: string;
}

describe("graph entity utilities", () => {
  describe("graph edge utilities", () => {
    describe(getGraphEdgeMetadata, () => {
      it("records a directed acyclic graph as directed with its source and target columns", () => {
        expect(getGraphEdgeMetadata(DirectedAcyclicGraphEdge)).toStrictEqual({
          directed: true,
          kind: "directed-acyclic-graph",
          sourceColumn: "source",
          targetColumn: "target",
        });
      });

      it("records a graph as directed by default", () => {
        expect(getGraphEdgeMetadata(DirectedEdge)).toStrictEqual({
          directed: true,
          kind: "graph",
          sourceColumn: "source",
          targetColumn: "target",
        });
      });

      it("records a graph declared undirected as undirected", () => {
        expect(getGraphEdgeMetadata(UndirectedEdge)).toStrictEqual({
          directed: false,
          kind: "graph",
          sourceColumn: "source",
          targetColumn: "target",
        });
      });

      it("records the label and weight columns when they are declared", () => {
        expect(getGraphEdgeMetadata(WeightedLabeledEdge)).toStrictEqual({
          directed: true,
          kind: "graph",
          labelColumn: "label",
          sourceColumn: "source",
          targetColumn: "target",
          weightColumn: "cost",
        });
      });

      it("inherits the endpoint, label, and weight properties from its base classes", () => {
        expect(getGraphEdgeMetadata(InheritingEdge)).toStrictEqual({
          directed: false,
          kind: "graph",
          labelColumn: "label",
          sourceColumn: "source",
          targetColumn: "target",
          weightColumn: "weight",
        });
      });

      it("inherits the kind of a decorated base class it does not decorate itself", () => {
        expect(getGraphEdgeMetadata(InheritedKindEdge)).toStrictEqual(
          getGraphEdgeMetadata(InheritingEdge),
        );
      });

      it("accepts a redeclared endpoint that keeps the base property name", () => {
        expect(getGraphEdgeMetadata(RedeclaredSourceEdge)).toStrictEqual({
          directed: true,
          kind: "directed-acyclic-graph",
          sourceColumn: "source",
          targetColumn: "target",
        });
      });

      it("rejects a class that is not decorated with @DirectedAcyclicGraph or @Graph", () => {
        expect(() => getGraphEdgeMetadata(UndecoratedEdge)).toThrow(
          new RenderEntitiesEdgeError(
            "UndecoratedEdge is not a graph edge: mark it with @DirectedAcyclicGraph() or @Graph()",
          ),
        );
      });

      it("rejects a class marked with both @DirectedAcyclicGraph and @Graph", () => {
        expect(() => getGraphEdgeMetadata(BothKindsEdge)).toThrow(
          new RenderEntitiesEdgeError(
            "BothKindsEdge declares more than one of @DirectedAcyclicGraph and @Graph; keep exactly one",
          ),
        );
      });

      it("rejects an edge with no @GraphSource property", () => {
        expect(() => getGraphEdgeMetadata(MissingSourceEdge)).toThrow(
          new RenderEntitiesEdgeError(
            "MissingSourceEdge has no @GraphSource property; a @DirectedAcyclicGraph or @Graph entity needs one",
          ),
        );
      });

      it("rejects an edge with no @GraphTarget property", () => {
        expect(() => getGraphEdgeMetadata(MissingTargetEdge)).toThrow(
          new RenderEntitiesEdgeError(
            "MissingTargetEdge has no @GraphTarget property; a @DirectedAcyclicGraph or @Graph entity needs one",
          ),
        );
      });

      it("rejects an edge that declares two @GraphSource properties", () => {
        expect(() => getGraphEdgeMetadata(TwoSourcesEdge)).toThrow(
          new RenderEntitiesEdgeError(
            "TwoSourcesEdge declares several @GraphSource properties (origin, source); keep one",
          ),
        );
      });

      it("rejects an edge that declares two @GraphTarget properties", () => {
        expect(() => getGraphEdgeMetadata(TwoTargetsEdge)).toThrow(
          new RenderEntitiesEdgeError(
            "TwoTargetsEdge declares several @GraphTarget properties (destination, target); keep one",
          ),
        );
      });

      it("rejects an edge that declares two @GraphLabel properties", () => {
        expect(() => getGraphEdgeMetadata(TwoLabelsEdge)).toThrow(
          new RenderEntitiesEdgeError(
            "TwoLabelsEdge declares several @GraphLabel properties (name, title); keep one",
          ),
        );
      });

      it("rejects an edge that declares two @GraphWeight properties", () => {
        expect(() => getGraphEdgeMetadata(TwoWeightsEdge)).toThrow(
          new RenderEntitiesEdgeError(
            "TwoWeightsEdge declares several @GraphWeight properties (cost, distance); keep one",
          ),
        );
      });

      it("rejects an endpoint redeclared under a new name beside the base's", () => {
        expect(() => getGraphEdgeMetadata(RedeclaringSourceEdge)).toThrow(
          new RenderEntitiesEdgeError(
            "RedeclaringSourceEdge declares several @GraphSource properties (origin, source); keep one",
          ),
        );
      });
    });
  });
});
