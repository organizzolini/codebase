// 🔐 Private Constants

// 🔑 Public Constants

/** Injection token for the options `CheckpointerModule.forRoot` receives. */
export const CHECKPOINTER_OPTIONS = Symbol("CHECKPOINTER_OPTIONS");

/** Metadata LangGraph and LangSmith add, which checkpoints do not keep. */
export const FRAMEWORK_METADATA_PATTERN = /^(?:langgraph_|ls_|thread_id$)/u;
