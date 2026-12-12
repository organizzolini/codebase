// 🏷️ Types

/**
 * What the API answers a query with.
 */
export interface ApiResponse {
  data?: unknown;
  errors?: { message: string }[];
}
