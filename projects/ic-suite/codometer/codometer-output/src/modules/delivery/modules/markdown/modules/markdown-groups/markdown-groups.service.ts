import { Inject, Injectable } from "@nestjs/common";

import { MarkdownBadgeService } from "../markdown-badge/markdown-badge.service";

import type { CodeStatisticsResult } from "@codometer/interface";

/**
 * Builds the badge group of each language codometer counts.
 */
@Injectable()
export class MarkdownGroupsService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(MarkdownBadgeService)
    private readonly badgeService: MarkdownBadgeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Renders the Css badge group. */
  public buildCssGroup(statistics: CodeStatisticsResult): string {
    const { css } = statistics;

    return this.badgeService.buildGroup("CSS", [
      this.badgeService.buildBadge("CSS Files", css.files, "264de4"),
      this.badgeService.buildBadge("CSS Lines", css.lines, "2965f1"),
      this.badgeService.buildBadge("CSS Rules", css.rules, "7c3aed"),
      this.badgeService.buildBadge("CSS Selectors", css.selectors, "8b5cf6"),
      this.badgeService.buildBadge(
        "CSS Declarations",
        css.declarations,
        "0284c7",
      ),
      this.badgeService.buildBadge("CSS At Rules", css.atRules, "f97316"),
      this.badgeService.buildBadge(
        "CSS Media Queries",
        css.mediaQueries,
        "ea580c",
      ),
      this.badgeService.buildBadge(
        "CSS Custom Properties",
        css.customProperties,
        "16a34a",
      ),
      this.badgeService.buildBadge("CSS Comments", css.comments, "64748b"),
      ...this.badgeService.buildCustomBadges(statistics, "css"),
    ]);
  }

  /** Renders the Hcl badge group. */
  public buildHclGroup(statistics: CodeStatisticsResult): string {
    const { hcl } = statistics;

    return this.badgeService.buildGroup("HCL", [
      this.badgeService.buildBadge("HCL Files", hcl.files, "844fba"),
      this.badgeService.buildBadge("HCL Lines", hcl.lines, "a78bfa"),
      this.badgeService.buildBadge("HCL Blocks", hcl.blocks, "7c3aed"),
      this.badgeService.buildBadge("HCL Resources", hcl.resources, "0284c7"),
      this.badgeService.buildBadge("HCL Variables", hcl.variables, "16a34a"),
      this.badgeService.buildBadge("HCL Outputs", hcl.outputs, "059669"),
      this.badgeService.buildBadge("HCL Attributes", hcl.attributes, "0ea5e9"),
      this.badgeService.buildBadge(
        "HCL Interpolations",
        hcl.interpolations,
        "db2777",
      ),
      this.badgeService.buildBadge("HCL Comments", hcl.comments, "64748b"),
      ...this.badgeService.buildCustomBadges(statistics, "hcl"),
    ]);
  }

  /** Renders the JavaScript badge group. */
  public buildJavascriptGroup(statistics: CodeStatisticsResult): string {
    const { javascript: js } = statistics;

    return this.badgeService.buildGroup("JavaScript", [
      this.badgeService.buildBadge("JavaScript Files", js.files, "f7df1e"),
      this.badgeService.buildBadge("Test Files", js.testFiles, "10b981"),
      this.badgeService.buildBadge(
        "External Packages",
        js.externalPackages,
        "8b5cf6",
      ),
      this.badgeService.buildBadge("Classes", js.classes, "7c3aed"),
      this.badgeService.buildBadge("Functions", js.functions, "16a34a"),
      this.badgeService.buildBadge("Methods", js.methods, "15803d"),
      this.badgeService.buildBadge(
        "Sync Functions",
        js.syncFunctions,
        "4ade80",
      ),
      this.badgeService.buildBadge(
        "Async Functions",
        js.asyncFunctions,
        "059669",
      ),
      this.badgeService.buildBadge("Constants", js.constants, "dc2626"),
      this.badgeService.buildBadge("Imports", js.imports, "0284c7"),
      this.badgeService.buildBadge("Exported Symbols", js.exported, "ea580c"),
      this.badgeService.buildBadge("Comments", js.comments, "64748b"),
      this.badgeService.buildBadge("Comment Lines", js.commentLines, "475569"),
      this.badgeService.buildBadge("TODO Comments", js.todos, "ca8a04"),
    ]);
  }

  /** Renders the Json badge group. */
  public buildJsonGroup(statistics: CodeStatisticsResult): string {
    const { json } = statistics;

    return this.badgeService.buildGroup("JSON", [
      this.badgeService.buildBadge("JSON Files", json.files, "a16207"),
      this.badgeService.buildBadge("JSON Lines", json.lines, "ca8a04"),
      this.badgeService.buildBadge("JSON Objects", json.objects, "7c3aed"),
      this.badgeService.buildBadge("JSON Arrays", json.arrays, "8b5cf6"),
      this.badgeService.buildBadge(
        "JSON Properties",
        json.properties,
        "0284c7",
      ),
      this.badgeService.buildBadge("JSON Strings", json.strings, "16a34a"),
      this.badgeService.buildBadge("JSON Numbers", json.numbers, "059669"),
      this.badgeService.buildBadge("JSON Booleans", json.booleans, "0ea5e9"),
      this.badgeService.buildBadge("JSON Nulls", json.nulls, "64748b"),
      this.badgeService.buildBadge("JSON Items", json.items, "475569"),
      this.badgeService.buildBadge("JSON Nodes", json.totalNodes, "dc2626"),
      this.badgeService.buildBadge("JSON Max Depth", json.maxDepth, "ea580c"),
      ...this.badgeService.buildCustomBadges(statistics, "json"),
    ]);
  }

  /** Renders the Jupyter badge group. */
  public buildJupyterGroup(statistics: CodeStatisticsResult): string {
    const { jupyter: nb } = statistics;

    return this.badgeService.buildGroup("Jupyter", [
      this.badgeService.buildBadge("Notebooks", nb.files, "f37626"),
      this.badgeService.buildBadge("Notebook Cells", nb.cells, "e8a33d"),
      this.badgeService.buildBadge("Code Cells", nb.codeCells, "3776ab"),
      this.badgeService.buildBadge(
        "Markdown Cells",
        nb.markdownCells,
        "083fa1",
      ),
      this.badgeService.buildBadge("Raw Cells", nb.rawCells, "9ca3af"),
      this.badgeService.buildBadge(
        "Executed Cells",
        nb.executedCells,
        "16a34a",
      ),
      this.badgeService.buildBadge("Cell Outputs", nb.outputs, "059669"),
      this.badgeService.buildBadge(
        "Notebook Code Lines",
        nb.codeLines,
        "4b8bbe",
      ),
      this.badgeService.buildBadge("Notebook Classes", nb.classes, "7c3aed"),
      this.badgeService.buildBadge(
        "Notebook Functions",
        nb.functions,
        "22c55e",
      ),
      this.badgeService.buildBadge("Notebook Imports", nb.imports, "0284c7"),
      this.badgeService.buildBadge(
        "Notebook Decorators",
        nb.decorators,
        "db2777",
      ),
      this.badgeService.buildBadge(
        "Notebook Prose Lines",
        nb.markdownLines,
        "1f6feb",
      ),
      this.badgeService.buildBadge("Notebook Headings", nb.headings, "a78bfa"),
      this.badgeService.buildBadge("Notebook Links", nb.links, "10b981"),
      this.badgeService.buildBadge("Notebook Images", nb.images, "34d399"),
      this.badgeService.buildBadge(
        "Notebook Code Blocks",
        nb.codeBlocks,
        "dc2626",
      ),
      this.badgeService.buildBadge(
        "Notebook Properties",
        nb.properties,
        "ca8a04",
      ),
      this.badgeService.buildBadge("Notebook Nodes", nb.totalNodes, "a16207"),
      this.badgeService.buildBadge("Notebook Max Depth", nb.maxDepth, "ea580c"),
      ...this.badgeService.buildCustomBadges(statistics, "jupyter"),
    ]);
  }

  /** Renders the Markdown badge group. */
  public buildMarkdownGroup(statistics: CodeStatisticsResult): string {
    const { markdown: md } = statistics;

    return this.badgeService.buildGroup("Markdown", [
      this.badgeService.buildBadge("Markdown Files", md.files, "083fa1"),
      this.badgeService.buildBadge("Markdown Lines", md.lines, "1f6feb"),
      this.badgeService.buildBadge("H1", md.headingLevel1, "7c3aed"),
      this.badgeService.buildBadge("H2", md.headingLevel2, "8b5cf6"),
      this.badgeService.buildBadge("H3", md.headingLevel3, "a78bfa"),
      this.badgeService.buildBadge("H4", md.headingLevel4, "c4b5fd"),
      this.badgeService.buildBadge("H5", md.headingLevel5, "ddd6fe"),
      this.badgeService.buildBadge("H6", md.headingLevel6, "ede9fe"),
      this.badgeService.buildBadge("Paragraphs", md.paragraphs, "64748b"),
      this.badgeService.buildBadge("Lists", md.lists, "16a34a"),
      this.badgeService.buildBadge("List Items", md.listItems, "22c55e"),
      this.badgeService.buildBadge(
        "Task List Items",
        md.taskListItems,
        "4ade80",
      ),
      this.badgeService.buildBadge("Tables", md.tables, "0284c7"),
      this.badgeService.buildBadge("Table Rows", md.tableRows, "0ea5e9"),
      this.badgeService.buildBadge("Links", md.links, "059669"),
      this.badgeService.buildBadge("Images", md.images, "10b981"),
      this.badgeService.buildBadge("Code Blocks", md.codeBlocks, "dc2626"),
      this.badgeService.buildBadge("Inline Code", md.inlineCode, "ef4444"),
      this.badgeService.buildBadge("Block Quotes", md.blockQuotes, "ca8a04"),
      this.badgeService.buildBadge(
        "Thematic Breaks",
        md.thematicBreaks,
        "a16207",
      ),
      ...this.badgeService.buildCustomBadges(statistics, "markdown"),
    ]);
  }

  /** Renders the Python badge group. */
  public buildPythonGroup(statistics: CodeStatisticsResult): string {
    const { python: py } = statistics;

    return this.badgeService.buildGroup("Python", [
      this.badgeService.buildBadge("Python Files", py.files, "3776ab"),
      this.badgeService.buildBadge("Python Lines", py.lines, "4b8bbe"),
      this.badgeService.buildBadge("Python Classes", py.classes, "7c3aed"),
      this.badgeService.buildBadge("Python Functions", py.functions, "16a34a"),
      this.badgeService.buildBadge("Python Protocols", py.protocols, "0ea5e9"),
      this.badgeService.buildBadge("Python Constants", py.constants, "dc2626"),
      this.badgeService.buildBadge("Python Imports", py.imports, "0284c7"),
      this.badgeService.buildBadge(
        "Python Decorators",
        py.decorators,
        "db2777",
      ),
      this.badgeService.buildBadge("Docstrings", py.docstrings, "6366f1"),
      this.badgeService.buildBadge(
        "Docstring Lines",
        py.docstringLines,
        "818cf8",
      ),
      this.badgeService.buildBadge("Python Comments", py.comments, "64748b"),
      this.badgeService.buildBadge(
        "Python Comment Lines",
        py.commentLines,
        "475569",
      ),
      ...this.badgeService.buildCustomBadges(statistics, "python"),
    ]);
  }

  /** Renders the Shell badge group. */
  public buildShellGroup(statistics: CodeStatisticsResult): string {
    const { shell } = statistics;

    return this.badgeService.buildGroup("Shell", [
      this.badgeService.buildBadge("Shell Files", shell.files, "89e051"),
      this.badgeService.buildBadge("Shell Lines", shell.lines, "4eaa25"),
      this.badgeService.buildBadge(
        "Shell Functions",
        shell.functions,
        "16a34a",
      ),
      this.badgeService.buildBadge(
        "Shell Variables",
        shell.variables,
        "0284c7",
      ),
      this.badgeService.buildBadge("Shell Exports", shell.exports, "ea580c"),
      this.badgeService.buildBadge(
        "Shell Conditionals",
        shell.conditionals,
        "7c3aed",
      ),
      this.badgeService.buildBadge("Shell Loops", shell.loops, "8b5cf6"),
      this.badgeService.buildBadge(
        "Shell Pipelines",
        shell.pipelines,
        "059669",
      ),
      this.badgeService.buildBadge("Shebangs", shell.shebangs, "6b7280"),
      this.badgeService.buildBadge("Shell Comments", shell.comments, "64748b"),
      this.badgeService.buildBadge(
        "Shell Comment Lines",
        shell.commentLines,
        "475569",
      ),
      ...this.badgeService.buildCustomBadges(statistics, "shell"),
    ]);
  }

  /** Renders the Sql badge group. */
  public buildSqlGroup(statistics: CodeStatisticsResult): string {
    const { sql } = statistics;

    return this.badgeService.buildGroup("SQL", [
      this.badgeService.buildBadge("SQL Files", sql.files, "e38c00"),
      this.badgeService.buildBadge("SQL Lines", sql.lines, "f29111"),
      this.badgeService.buildBadge("SQL Statements", sql.statements, "7c3aed"),
      this.badgeService.buildBadge("SQL Selects", sql.selects, "16a34a"),
      this.badgeService.buildBadge("SQL Inserts", sql.inserts, "22c55e"),
      this.badgeService.buildBadge("SQL Updates", sql.updates, "0ea5e9"),
      this.badgeService.buildBadge("SQL Deletes", sql.deletes, "dc2626"),
      this.badgeService.buildBadge("SQL Creates", sql.creates, "0284c7"),
      this.badgeService.buildBadge("SQL Joins", sql.joins, "8b5cf6"),
      this.badgeService.buildBadge(
        "SQL CTEs",
        sql.commonTableExpressions,
        "059669",
      ),
      this.badgeService.buildBadge("SQL Comments", sql.comments, "64748b"),
      ...this.badgeService.buildCustomBadges(statistics, "sql"),
    ]);
  }

  /** Renders the Toml badge group. */
  public buildTomlGroup(statistics: CodeStatisticsResult): string {
    const { toml } = statistics;

    return this.badgeService.buildGroup("TOML", [
      this.badgeService.buildBadge("TOML Files", toml.files, "9c4221"),
      this.badgeService.buildBadge("TOML Lines", toml.lines, "b45309"),
      this.badgeService.buildBadge("TOML Tables", toml.tables, "7c3aed"),
      this.badgeService.buildBadge(
        "TOML Array Tables",
        toml.arrayTables,
        "8b5cf6",
      ),
      this.badgeService.buildBadge("TOML Keys", toml.keys, "0284c7"),
      this.badgeService.buildBadge("TOML Arrays", toml.arrays, "16a34a"),
      this.badgeService.buildBadge("TOML Comments", toml.comments, "64748b"),
      ...this.badgeService.buildCustomBadges(statistics, "toml"),
    ]);
  }

  /** Renders the TypeScript badge group. */
  public buildTypescriptGroup(statistics: CodeStatisticsResult): string {
    const { typescript: ts } = statistics;

    return this.badgeService.buildGroup("TypeScript", [
      this.badgeService.buildBadge("TypeScript Files", ts.files, "3178c6"),
      this.badgeService.buildBadge("Interfaces", ts.interfaces, "0ea5e9"),
      this.badgeService.buildBadge(
        "Generic Declarations",
        ts.genericDeclarations,
        "0369a1",
      ),
      this.badgeService.buildBadge("Enums", ts.enums, "f97316"),
      this.badgeService.buildBadge("Decorators", ts.decorators, "db2777"),
      this.badgeService.buildBadge("Doc Comments", ts.docComments, "6366f1"),
      ...this.badgeService.buildCustomBadges(statistics, "typescript"),
    ]);
  }

  /** Renders the Yaml badge group. */
  public buildYamlGroup(statistics: CodeStatisticsResult): string {
    const { yaml } = statistics;

    return this.badgeService.buildGroup("YAML", [
      this.badgeService.buildBadge("YAML Files", yaml.files, "cb171e"),
      this.badgeService.buildBadge("YAML Lines", yaml.lines, "e34c26"),
      this.badgeService.buildBadge("YAML Documents", yaml.documents, "f97316"),
      this.badgeService.buildBadge("YAML Mappings", yaml.mappings, "7c3aed"),
      this.badgeService.buildBadge("YAML Sequences", yaml.sequences, "8b5cf6"),
      this.badgeService.buildBadge("YAML Keys", yaml.keys, "0284c7"),
      this.badgeService.buildBadge("YAML Scalars", yaml.scalars, "16a34a"),
      this.badgeService.buildBadge("YAML Anchors", yaml.anchors, "059669"),
      this.badgeService.buildBadge("YAML Aliases", yaml.aliases, "10b981"),
      this.badgeService.buildBadge("YAML Comments", yaml.comments, "64748b"),
      this.badgeService.buildBadge("YAML Max Depth", yaml.maxDepth, "ea580c"),
      ...this.badgeService.buildCustomBadges(statistics, "yaml"),
    ]);
  }
}
