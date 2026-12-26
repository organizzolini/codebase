#!/bin/bash
#
# PreToolUse hook: stops subagents spawning above Opus/Sol level.
#
#   - Silent for Haiku/Luna, Sonnet/Terra, or Opus/Sol, or an agent with no `model`
#     (it falls back to CLAUDE_CODE_SUBAGENT_MODEL)
#   - Denies a `model` naming Fable
#   - Denies Explore and Plan calls without `model`, ignoring the fallback

command -v jq &>/dev/null || exit 0

jq -c '
  (.tool_input.model // .toolArgs.model // "") as $model |
  (.tool_input.subagent_type // .tool_input.agent_type // .toolArgs.agent_type // "") as $subagent_type |
  if ($model | test("fable"; "i")) then
    {
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: "Subagents cannot use a model above Opus/Sol level (reserved for human-selected main sessions). Retry with a Haiku/Luna-level model (\"haiku\"/\"luna\", default), or, when really necessary, a Sonnet/Terra-level (\"sonnet\"/\"terra\") or Opus/Sol-level (\"opus\"/\"sol\") model."
      }
    }
  elif (($subagent_type | test("^(explore|plan)$"; "i")) and ($model == "")) then
    {
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: "Built-in Explore and Plan subagents inherit the main session model when model is omitted. Retry with a Haiku/Luna-level model (\"haiku\"/\"luna\"), or, when really necessary, a Sonnet/Terra-level (\"sonnet\"/\"terra\") or Opus/Sol-level (\"opus\"/\"sol\") model."
      }
    }
  else
    empty
  end
'
