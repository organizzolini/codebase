// 🔐 Private Constants

// 🔑 Public Constants

/** Sentinel author UUID for records this process creates or updates. */
export const LEXICO_INGESTION_BY_ID = "02e585d7-e8b0-412c-b9a8-0e5a65820ea7";

/** What pg and its pool say of a lost or unobtainable connection. */
export const LOST_CONNECTION_MESSAGE =
  /^(Connection terminated|timeout exceeded when trying to connect)/;

/** A network failure's error code, unlike a file's `ENOENT`. */
export const SOCKET_ERROR_CODE =
  /^(EAI_AGAIN|ENOTFOUND|EPIPE|ETIMEDOUT|E(CONN|HOST|NET|ADDR)[A-Z]+)$/;

/** Error code classes that reject the data sent: cardinality, data, integrity, limits. */
export const REJECTED_DATA_CODE_CLASSES = new Set(["21", "22", "23", "54"]);
