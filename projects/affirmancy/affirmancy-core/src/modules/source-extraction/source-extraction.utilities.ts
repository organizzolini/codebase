import {
  BLANK_LINE_RUN,
  BLOCK_ELEMENT_NAMES,
  ELEMENT_NODE_TYPE,
  HEADING_ELEMENT_PATTERN,
  HIDDEN_ELEMENT_NAMES,
  SPACES_BEFORE_NEWLINE,
  TABLE_CELL_ELEMENT_NAMES,
  TABLE_CELL_SEPARATOR,
  TEXT_NODE_TYPE,
  WHITESPACE_RUN,
} from "./source-extraction.constants";

/**
 * Renders a node as plain text, one line per block, so that what the page
 * shows apart stays apart: table cells become `| a | b |` rows, a list item
 * starts with `- `, a heading with `#`. `textContent` would glue `<td>`s and
 * paragraphs into one word.
 */
export function renderNodeAsText(node: Node): string {
  return writeNode(node, "\n")
    .replaceAll(SPACES_BEFORE_NEWLINE, "\n")
    .replaceAll(BLANK_LINE_RUN, "\n")
    .trim();
}

/** Whether the element breaks the text around it: any block, and inside a cell a row or cell too. */
function breaksText(name: string, separator: " " | "\n"): boolean {
  return (
    BLOCK_ELEMENT_NAMES.has(name) ||
    (separator === " " && (name === "TR" || TABLE_CELL_ELEMENT_NAMES.has(name)))
  );
}

/** Whether the node is an element. */
function isElement(node: Node): node is Element {
  return node.nodeType === ELEMENT_NODE_TYPE;
}

/** Whether the node is a piece of text. */
function isText(node: Node): node is Text {
  return node.nodeType === TEXT_NODE_TYPE;
}

/** The marker a block starts its line with: `#`s for a heading, `- ` for a list item. */
function linePrefix(name: string): string {
  const heading = HEADING_ELEMENT_PATTERN.exec(name);

  if (heading) {
    return `${"#".repeat(Number(heading[1]))} `;
  }

  return name === "LI" ? "- " : "";
}

/** What `separator` puts around a block: a newline in a page, a space in a cell. */
function writeNode(node: Node, separator: " " | "\n"): string {
  if (isText(node)) {
    return node.data.replaceAll(WHITESPACE_RUN, " ");
  }

  if (!isElement(node)) {
    return "";
  }

  const name = node.tagName;

  if (HIDDEN_ELEMENT_NAMES.has(name)) {
    return "";
  }

  if (name === "TR" && separator === "\n") {
    return writeRow(node);
  }

  if (name === "BR") {
    return separator;
  }

  const content = [...node.childNodes]
    .map((child) => writeNode(child, separator))
    .join("");

  return breaksText(name, separator)
    ? `${separator}${linePrefix(name)}${content.trim()}${separator}`
    : content;
}

/** A row's cells, each flattened to one line, between bars. */
function writeRow(row: Element): string {
  const cells = [...row.children].filter((child) =>
    TABLE_CELL_ELEMENT_NAMES.has(child.tagName),
  );
  const text = cells
    .map((cell) => writeNode(cell, " ").replaceAll(WHITESPACE_RUN, " ").trim())
    .join(TABLE_CELL_SEPARATOR);

  return `\n| ${text} |\n`;
}
