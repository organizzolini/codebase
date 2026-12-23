import type { NumbersSorting } from "./numbers-query.types";

// 🌎 Public Functions

/** A sorting level's direction in SQL. */
export function directionOf({
  order,
}: Pick<NumbersSorting, "order">): "asc" | "desc" {
  return order === "descending" ? "desc" : "asc";
}

// 🔏 Private Functions
