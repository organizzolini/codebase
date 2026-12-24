import type { NumbersSorting } from "../requests/requests.types";

// 🌎 Public Functions

/** A sorting level's direction in SQL. */
export function directionOf({
  order,
}: Pick<NumbersSorting, "order">): "asc" | "desc" {
  return order === "descending" ? "desc" : "asc";
}

/** The total a statement repeats on each of its rows. */
export function totalOf(rows: readonly { total: number }[]): number {
  return Math.max(0, ...rows.map(({ total }) => total));
}

// 🔏 Private Functions
