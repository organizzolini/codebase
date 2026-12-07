import { registerEnumType } from "@nestjs/graphql";

/** Which way a sort runs. */
export const SortDirection = {
  ASC: "ASC",
  DESC: "DESC",
} as const;

/** One direction of {@link SortDirection}. */
export type SortDirection = (typeof SortDirection)[keyof typeof SortDirection];

registerEnumType(SortDirection, {
  description: "The direction a sort runs.",
  name: "SortDirection",
});
