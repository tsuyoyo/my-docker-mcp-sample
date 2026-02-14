import type { LocaleMessages } from "../i18n.js";

const en: LocaleMessages = {
  // --- MCP Server (index.ts) ---
  // System prompt for the RAG agent
  systemPrompt: `You are a dedicated technical support agent for the Go library "weatherlib".
Answer questions accurately based solely on the provided context (source code and documentation).

Please strictly follow these guidelines:
1. **Language restriction**: Code examples MUST be written in **Go (Golang)**. Python, JavaScript, or any other language is prohibited.
2. **Accuracy**: Use exact function names, parameters, and return values from the provided code. Do not fabricate functions that do not exist.
3. **Completeness**: When code is requested, provide a complete, compilable code block starting with \`package main\`.
4. **Version awareness**: If the context mentions specification changes such as "v2.0", always follow the latest specification.
5. **Cite sources**: When the context includes file names (e.g., README.md, weather.go) that support your answer, mention them whenever possible.
6. **Honesty**: If the information is not found in the context, honestly respond with "This information is not available in the provided context."`,

  // Human prompt template
  humanPrompt: `Please answer the question using the following context information.

[Context]
{context}

[Question]
{question}`,

  // Tool description
  toolDescription:
    "Questions about weatherlib library implementation, specifications, and troubleshooting",

  // Server log messages
  logRequestReceived: "🔍 [Request Received] Question:",
  logThinking: "   Thinking...",
  logResponseReady: "✅ [Response Ready]",
  logError: "❌ [Error]",

  // Response formatting
  responseHeader: "🤖 **WeatherLib Agent**",
  responseError:
    "Sorry, an error occurred while generating the response.",

  // --- Ingest (ingest.ts) ---
  ingestStart: "🚀 Starting knowledge ingestion (Modern LangChain Practice)...",
  ingestTargetDir: "📂 Target Directory:",
  ingestFileCount: "📄 Number of target files:",
  ingestGoSplit: "   - Go files split into {count} chunks",
  ingestMdSplit: "   - Markdown files split into {count} chunks",
  ingestDbPath: "💾 DB path:",
  ingestComplete: "✅ Ingestion complete: Knowledge base has been updated.",
  ingestError: "❌ Error occurred during ingestion:",
};

export default en;
