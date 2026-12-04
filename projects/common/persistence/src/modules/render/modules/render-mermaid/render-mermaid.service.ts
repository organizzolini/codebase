import { Injectable } from "@nestjs/common";

import { RenderMermaidFlowchartService } from "./modules/render-mermaid-flowchart/render-mermaid-flowchart.service";
import { RenderMermaidSectionsService } from "./modules/render-mermaid-sections/render-mermaid-sections.service";
import {
  RENDER_MERMAID_MAXIMUM_CHARACTERS,
  RENDER_MERMAID_MAXIMUM_EDGES,
  RENDER_MERMAID_SECTION_NODES,
  RENDER_MERMAID_TREE_BRANCH,
  RENDER_MERMAID_TREE_GAP,
  RENDER_MERMAID_TREE_GUIDE,
  RENDER_MERMAID_TREE_LAST_BRANCH,
  RENDER_MERMAID_WARNING_THRESHOLD,
} from "./render-mermaid.constants";

import type {
  FileTreePlan,
  FileTreePosition,
  FileTreeView,
  GraphEdge,
  GraphGroup,
  GraphMermaidOptions,
  GraphMermaidRendering,
  GraphMermaidSection,
  GraphModel,
  GraphNeighborhood,
  GraphNode,
  GraphTreeTruncation,
} from "./render-mermaid.types";

/**
 * Draws graph models as Mermaid flowcharts for the command line's commands.
 */
@Injectable()
export class RenderMermaidService {
  // 🏗 Dependency Injection

  constructor(
    private readonly flowchart: RenderMermaidFlowchartService,
    private readonly sections: RenderMermaidSectionsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Draws one node's line, then those of the nodes placed under it, each under
   * its own branch and the guides of the lines above.
   */
  private drawNode(
    id: string,
    view: FileTreeView,
    { below, branch, lead, under }: FileTreePosition,
  ): void {
    const node = view.nodes.get(id);
    if (node === undefined) throw new Error(`Node "${id}" is not a node`);
    const others: string[] = [];
    for (const parent of view.plan.parents.get(id) ?? []) {
      if (parent !== under) {
        others.push(view.nodes.get(parent)?.label ?? parent);
      }
    }
    view.lines.push(`${lead}${branch}${this.fileTreeText(node, others)}`);
    const kids = view.plan.placed.get(id) ?? [];
    for (const [position, child] of kids.entries()) {
      const last = position === kids.length - 1;
      this.drawNode(child, view, {
        below: last ? RENDER_MERMAID_TREE_GAP : RENDER_MERMAID_TREE_GUIDE,
        branch: last
          ? RENDER_MERMAID_TREE_LAST_BRANCH
          : RENDER_MERMAID_TREE_BRANCH,
        lead: `${lead}${below}`,
        under: id,
      });
    }
  }

  /** The tree of the neighborhoods' nodes and edges, as lines. */
  private fileTreeLines(
    neighborhoods: readonly GraphNeighborhood[],
    nodes: ReadonlyMap<string, GraphNode>,
  ): string[] {
    const members: GraphNode[] = [];
    const edges: GraphEdge[] = [];
    for (const neighborhood of neighborhoods) {
      for (const node of neighborhood.nodes) members.push(node);
      for (const edge of neighborhood.edges) edges.push(edge);
    }
    const view: FileTreeView = {
      lines: [],
      nodes,
      plan: this.placeNodes(members, edges),
    };
    for (const id of view.plan.roots) {
      this.drawNode(id, view, {
        below: "",
        branch: "",
        lead: "",
        under: undefined,
      });
    }
    return view.lines;
  }

  /** A node's label, its icon in brackets, its note after a dash, and the labels of the other parents it is also under. */
  private fileTreeText(node: GraphNode, others: readonly string[]): string {
    const icon =
      node.icon === undefined || node.icon === "" ? "" : ` [${node.icon}]`;
    const note =
      node.note === undefined || node.note === "" ? "" : ` — ${node.note}`;
    const also =
      others.length === 0 ? "" : ` (also under ${others.join(", ")})`;
    return `${node.label}${icon}${note}${also}`.replaceAll(/\r?\n/g, " ");
  }

  /** The limit warnings of one drawn group, each named by the titles when it is a section. */
  private groupWarnings(
    group: GraphGroup,
    diagram: string,
    titles: readonly string[],
  ): string[] {
    let edges = 0;
    for (const neighborhood of group.neighborhoods) {
      edges += neighborhood.edges.length;
    }
    const prefix = titles.length === 0 ? "" : `${titles.join(", ")}: `;
    return this.limitWarnings(edges, diagram.length).map(
      (warning) => `${prefix}${warning}`,
    );
  }

  /** Indexes `nodes` by id, rejecting a repeated id. */
  private indexNodes(nodes: readonly GraphNode[]): Map<string, GraphNode> {
    const byId = new Map<string, GraphNode>();
    for (const node of nodes) {
      if (byId.has(node.id)) throw new Error(`Duplicate node id "${node.id}"`);
      byId.set(node.id, node);
    }
    return byId;
  }

  /** Warns when a count reaches the warning share of its limit, or passes it. */
  private limitWarning(
    count: number,
    maximum: number,
    unit: "character" | "edge",
  ): string | undefined {
    const subject =
      unit === "edge"
        ? `Diagram has ${count} edges`
        : `Diagram is ${count} characters`;
    if (count > maximum) {
      return `${subject}, over Mermaid's ${maximum}-${unit} limit`;
    }
    if (count >= maximum * RENDER_MERMAID_WARNING_THRESHOLD) {
      return `${subject}, nearing Mermaid's ${maximum}-${unit} limit`;
    }
    return undefined;
  }

  /** Each node's children and parents, in edge order, parents once. */
  private linkNodes(edges: readonly GraphEdge[]): {
    children: Map<string, string[]>;
    parents: Map<string, string[]>;
  } {
    const children = new Map<string, string[]>();
    const parents = new Map<string, string[]>();
    for (const { source, target } of edges) {
      children.set(source, [...(children.get(source) ?? []), target]);
      const above = parents.get(target) ?? [];
      if (!above.includes(source)) parents.set(target, [...above, source]);
    }
    return { children, parents };
  }

  /** Gives each node its one place, under the first parent that reaches it. */
  private placeNodes(
    members: readonly GraphNode[],
    edges: readonly GraphEdge[],
  ): FileTreePlan {
    const { children, parents } = this.linkNodes(edges);
    const placed = new Map<string, string[]>();
    const roots: string[] = [];
    const seen = new Set<string>();
    const place = (id: string): void => {
      seen.add(id);
      for (const child of children.get(id) ?? []) {
        if (seen.has(child)) continue;
        placed.set(id, [...(placed.get(id) ?? []), child]);
        place(child);
      }
    };
    for (const { id } of members) {
      if (!parents.has(id)) {
        roots.push(id);
        place(id);
      }
    }
    for (const { id } of members) {
      if (!seen.has(id)) {
        roots.push(id);
        place(id);
      }
    }
    return { parents, placed, roots };
  }

  /**
   * Draws `graph` as a text tree, one line per node.
   * @throws Error on a duplicate node id, or an edge naming no node.
   */
  private renderGraphFileTree(
    graph: GraphModel,
    options: GraphMermaidOptions = {},
  ): GraphMermaidRendering {
    const nodes = this.indexNodes(graph.nodes);
    const sectioned = options.sections === true;
    const groups = this.sections.packNeighborhoods(
      this.sections.findNeighborhoods(graph),
      sectioned ? RENDER_MERMAID_SECTION_NODES : Number.POSITIVE_INFINITY,
    );
    const sections: GraphMermaidSection[] = [];
    for (const { neighborhoods } of groups) {
      sections.push({
        diagram: this.fileTreeLines(neighborhoods, nodes).join("\n"),
        titles: neighborhoods.map(({ title }) => title),
      });
    }
    const diagram = sections.map((section) => section.diagram).join("\n");
    return {
      diagram,
      language: "text",
      ...(sectioned ? { sections } : {}),
      warnings: [...graph.warnings],
    };
  }

  /** A truncation node's id under `parent`, unused by any node in `taken`. */
  private truncationId(parent: string, taken: Set<string>): string {
    let id = `${parent}/more`;
    for (let suffix = 2; taken.has(id); suffix += 1) {
      id = `${parent}/more-${String(suffix)}`;
    }
    taken.add(id);
    return id;
  }

  // 🌎 Public Methods

  /** Warnings for an edge count or diagram length nearing or past Mermaid's limits. */
  limitWarnings(edges: number, characters: number): string[] {
    const warnings = [
      this.limitWarning(edges, RENDER_MERMAID_MAXIMUM_EDGES, "edge"),
      this.limitWarning(
        characters,
        RENDER_MERMAID_MAXIMUM_CHARACTERS,
        "character",
      ),
    ];
    return warnings.filter(
      (warning): warning is string => warning !== undefined,
    );
  }

  /**
   * Draws `graph` as the diagram `options` name: a flowchart by default, see
   * `renderGraphMermaid`, or a file tree, see `renderGraphFileTree`.
   */
  render(
    graph: GraphModel,
    options?: GraphMermaidOptions,
  ): GraphMermaidRendering {
    return options?.diagram === "filetree"
      ? this.renderGraphFileTree(graph, options)
      : this.renderGraphMermaid(graph, options);
  }

  /** Wraps a rendering in a fence of its language, its warnings after. */
  renderGraphMarkdown(rendering: GraphMermaidRendering): string {
    const lines = [
      this.sections.fencedBlock(rendering.diagram, rendering.language),
      ...this.sections.warningLines([rendering]),
    ];
    return `${lines.join("\n")}\n`;
  }

  /**
   * Draws `graph` as a compact flowchart, or small ones with `sections`.
   * @throws Error on a duplicate id, or an edge naming no node.
   */
  renderGraphMermaid(
    graph: GraphModel,
    options: GraphMermaidOptions = {},
  ): GraphMermaidRendering {
    const context = this.flowchart.flowchartContext(
      graph,
      options.direction ?? "LR",
    );
    const sectioned = options.sections === true;
    const groups = this.sections.packNeighborhoods(
      this.sections.findNeighborhoods(graph),
      sectioned ? RENDER_MERMAID_SECTION_NODES : Number.POSITIVE_INFINITY,
    );
    const sections: GraphMermaidSection[] = [];
    const warnings = [...graph.warnings];
    for (const group of groups) {
      const diagram = this.flowchart.drawFlowchart(
        group.neighborhoods,
        context,
        group.start,
      );
      const titles = group.neighborhoods.map(({ title }) => title);
      sections.push({ diagram, titles });
      warnings.push(
        ...this.groupWarnings(group, diagram, sectioned ? titles : []),
      );
    }
    const diagram = sections.map((section) => section.diagram).join("\n\n");
    return sectioned
      ? { diagram, language: "mermaid", sections, warnings }
      : { diagram, language: "mermaid", warnings };
  }

  /**
   * Joins page renderings into one Markdown document, with an index when sectioned.
   */
  renderGraphPagesMarkdown(
    renderings: readonly GraphMermaidRendering[],
    headings: readonly string[],
  ): string {
    if (this.sections.sectionCount(renderings) > 1) {
      return this.sections.renderSectionsMarkdown(renderings, headings);
    }
    const [only] = renderings;
    if (renderings.length === 1 && only !== undefined) {
      return this.renderGraphMarkdown(only);
    }
    const pages: string[] = [];
    for (const [index, rendering] of renderings.entries()) {
      const heading = headings[index] ?? `Page ${index + 1}`;
      pages.push(`## ${heading}\n\n${this.renderGraphMarkdown(rendering)}`);
    }
    return pages.join("\n");
  }

  /**
   * The truncation nodes, edges, and warnings drawn for `truncations`, each node
   * under its parent with an id unused in `taken`.
   */
  truncationParts(
    truncations: readonly GraphTreeTruncation[],
    taken: Set<string>,
  ): {
    readonly edges: GraphEdge[];
    readonly nodes: GraphNode[];
    readonly warnings: string[];
  } {
    const edges: GraphEdge[] = [];
    const nodes: GraphNode[] = [];
    const warnings: string[] = [];

    for (const { hidden, limit, maximum, parent } of truncations) {
      const id = this.truncationId(parent, taken);
      nodes.push({ id, label: `… ${hidden} more`, marker: "truncation" });
      edges.push({ source: parent, target: id });
      warnings.push(
        `Node ${parent} hides ${hidden} ${hidden === 1 ? "child" : "children"} beyond ${limit} ${maximum}`,
      );
    }

    return { edges, nodes, warnings };
  }
}
