// ♟️ Constants

/** Injection token for the options `CheckpointerModule.forRoot` receives. */
export const CHECKPOINTER_OPTIONS = Symbol("CHECKPOINTER_OPTIONS");

/** Config metadata that LangGraph and LangSmith add themselves, which a checkpoint does not keep. */
export const FRAMEWORK_METADATA_PATTERN = /^(?:langgraph_|ls_|thread_id$)/u;
