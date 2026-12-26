// 🏷️ Types

/** Bookkeeping for Tarjan's algorithm, threaded as one object. */
export interface TarjanState<NodeId> {
  readonly componentIdByNode: Map<NodeId, number>;
  readonly frames: TraversalFrame<NodeId>[];
  readonly lowLink: Map<NodeId, number>;
  readonly memberIdsByComponent: NodeId[][];
  readonly onStack: Set<NodeId>;
  readonly order: Map<NodeId, number>;
  readonly pending: NodeId[];
  sequence: number;
}

/** One frame of the explicit stack the iterative traversal walks. */
export interface TraversalFrame<NodeId> {
  readonly nodeId: NodeId;
  /** How many successors of this node have been visited so far. */
  successorIndex: number;
}
