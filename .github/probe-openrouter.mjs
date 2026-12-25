// Temporary probe: records each OpenRouter exchange OpenWiki makes. Never logs headers sent.
import { appendFileSync } from "node:fs";

const original = globalThis.fetch;
const file = process.env.PROBE_LOG;
let count = 0;
const cut = (value, size = 300) =>
  (typeof value === "string" ? value : (JSON.stringify(value) ?? "")).replace(/\s+/gu, " ").slice(0, size);
const log = (entry) => {
  appendFileSync(file, `PROBE ${JSON.stringify(entry)}\n`);
};

function summarize(text) {
  const out = { calls: {}, content: "", reasoning: 0 };
  const chunks = text.trimStart().startsWith("{")
    ? [text]
    : text.split("\n").filter((l) => l.startsWith("data: ") && !l.includes("[DONE]")).map((l) => l.slice(6));
  for (const chunk of chunks) {
    let json;
    try { json = JSON.parse(chunk); } catch { out.unparsed = cut(chunk); continue; }
    out.model = json.model ?? out.model;
    out.provider = json.provider ?? out.provider;
    if (json.error) out.error = cut(json.error, 1500);
    if (json.usage) out.usage = [json.usage.prompt_tokens, json.usage.completion_tokens];
    const choice = json.choices?.[0];
    if (!choice) continue;
    if (choice.error) out.error = cut(choice.error, 1500);
    out.finish = choice.finish_reason ?? out.finish;
    out.nativeFinish = choice.native_finish_reason ?? out.nativeFinish;
    const message = choice.message ?? choice.delta ?? {};
    out.content += message.content ?? "";
    out.reasoning += (message.reasoning ?? "").length;
    for (const [i, call] of (message.tool_calls ?? []).entries()) {
      const slot = (out.calls[call.index ?? i] ??= { name: "", args: "" });
      slot.name += call.function?.name ?? "";
      slot.args += call.function?.arguments ?? "";
    }
  }
  out.calls = Object.values(out.calls).map(({ name, args }) => {
    let valid = true;
    try { JSON.parse(args || "{}"); } catch { valid = false; }
    return { name, valid, args: cut(args, 160) };
  });
  out.contentLength = out.content.length;
  out.content = cut(out.content, 1500);
  return out;
}

globalThis.fetch = async function probeFetch(input, init) {
  const url = typeof input === "string" ? input : (input.url ?? String(input));
  if (!url.includes("openrouter.ai")) return original(input, init);
  const id = ++count;
  const started = Date.now();
  const base = { id, at: new Date().toISOString() };
  try {
    const raw = init?.body ?? (input instanceof Request ? await input.clone().text() : "");
    const body = JSON.parse(typeof raw === "string" ? raw : new TextDecoder().decode(raw));
    const last = body.messages?.at(-1);
    log({ ...base, request: { model: body.model, stream: body.stream, maxTokens: body.max_tokens, bytes: raw.length, messages: body.messages?.length, tools: body.tools?.map((t) => t.function?.name), lastRole: last?.role, last: cut(last?.content, 400) } });
  } catch (error) { log({ ...base, requestUnread: String(error) }); }
  try {
    const response = await original(input, init);
    const headers = Object.fromEntries([...response.headers].filter(([k]) => /ratelimit|retry-after|generation/iu.test(k)));
    response.clone().text().then(
      (text) => log({ id, ms: Date.now() - started, status: response.status, headers, ...(response.ok ? summarize(text) : { error: cut(text, 1500) }) }),
      (error) => log({ id, ms: Date.now() - started, status: response.status, bodyFailed: String(error) }),
    );
    return response;
  } catch (error) {
    log({ id, ms: Date.now() - started, threw: String(error), cause: String(error?.cause ?? "") });
    throw error;
  }
};
