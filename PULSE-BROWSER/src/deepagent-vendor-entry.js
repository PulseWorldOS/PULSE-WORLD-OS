// ============================================================================
//  PULSE-BROWSER/src/deepagent-vendor-entry.js
//  Browser-safe ES module entry bundled by PULSE-BROWSER/build-deepagent.mjs
//  into PULSE-BROWSER/PBDeepAgentBundle.js for Chrome Extension MV3.
// ============================================================================
export { BaseChatModel } from "@langchain/core/language_models/chat_models";
export {
  AIMessage,
  HumanMessage,
  SystemMessage,
  ToolMessage,
} from "@langchain/core/messages";
export { tool } from "@langchain/core/tools";
export {
  createDeepAgent,
  StateBackend,
  CompositeBackend,
  StoreBackend,
  BASE_AGENT_PROMPT,
} from "deepagents/browser";
export { MemorySaver } from "@langchain/langgraph/web";
import { AsyncLocalStorage } from "async_hooks";
import { AsyncLocalStorageProviderSingleton } from "@langchain/core/singletons";
import { z } from "zod";
import { zodToJsonSchema as legacyZodToJsonSchema } from "zod-to-json-schema";

// Register our Promise-aware browser AsyncLocalStorage shim so LangGraph getConfig()
// and DeepAgents StateBackend virtual files (write_file/edit_file/read_file) work in MV3!
try {
  if (typeof AsyncLocalStorageProviderSingleton?.initializeGlobalInstance === "function") {
    AsyncLocalStorageProviderSingleton.initializeGlobalInstance(new AsyncLocalStorage());
  }
} catch (_) {}

// Enforce jitless mode so Zod v4 never attempts dynamic codegen under Chrome MV3 CSP
try {
  if (typeof z.config === "function") {
    z.config({ jitless: true });
  }
} catch (_) {}

export { z };

/**
 * Converts either Zod v4 (used by deepagents@1.17+) or Zod v3 schemas into
 * clean JSON Schema objects suitable for WebLLM / OpenAI tool calling.
 */
export function zodToJsonSchema(schema, options = {}) {
  if (!schema || typeof schema !== "object") {
    return { type: "object", properties: {} };
  }
  try {
    // Zod v4 native JSON Schema converter (schema._zod exists on all Zod v4 types)
    if (schema._zod && typeof z.toJSONSchema === "function") {
      const json = z.toJSONSchema(schema, { unrepresentable: "any", ...options });
      if (json && typeof json === "object") {
        const { $schema, ...clean } = json;
        return clean;
      }
    }
    const legacy = legacyZodToJsonSchema(schema, options);
    if (legacy && typeof legacy === "object" && (legacy.type || legacy.properties)) {
      const { $schema, ...clean } = legacy;
      return clean;
    }
  } catch (_) {}
  return { type: "object", properties: {} };
}
