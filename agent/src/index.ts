import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { ChatOllama } from "@langchain/ollama";
import { HuggingFaceTransformersEmbeddings } from "@langchain/community/embeddings/hf_transformers";
import { LanceDB } from "@langchain/community/vectorstores/lancedb";
import { connect } from "@lancedb/lancedb";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { RunnableSequence, RunnablePassthrough } from "@langchain/core/runnables";
import { Document } from "@langchain/core/documents";
import * as path from "path";
import { fileURLToPath } from "url";
import { t, currentLocale } from "./i18n.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- 1. RAG Setup (Modern Approach) ---
console.error(`[i18n] Locale: ${currentLocale}`);

// DB connection / DB接続
const dbPath = path.join(__dirname, "../data/lancedb");
const db = await connect(dbPath);
const table = await db.openTable("vectors");

// Local embedding model (must match the ingest side) / ローカルモデル (Ingest側と合わせる必要あり)
const embeddings = new HuggingFaceTransformersEmbeddings({
  modelName: "Xenova/all-MiniLM-L6-v2",
});

const vectorStore = new LanceDB(embeddings, { table });

// Retriever: fetch extra results to fill the context window / 検索結果を多めに取得
const retriever = vectorStore.asRetriever(6);

// Model: Local LLM via Ollama / ローカルLLM (Ollama)
const model = new ChatOllama({
  baseUrl: process.env.OLLAMA_BASE_URL || "http://localhost:11434", // Use http://host.docker.internal:11434 from Docker
  model: "gemma3", 
  temperature: 0,
});

// Prompt: Locale-aware chat prompt template
const prompt = ChatPromptTemplate.fromMessages([
  ["system", t.systemPrompt],
  ["human", t.humanPrompt],
]);

// Helper: stringify documents including their source file name / ドキュメントをソースファイル名付きで文字列化
const formatDocumentsWithSource = (docs: Document[]): string => {
  return docs
    .map((doc) => {
      const source = doc.metadata.source || "unknown";
      const content = doc.pageContent;
      return `--- [File: ${source}] ---\n${content}\n`;
    })
    .join("\n");
};

// LCEL Chain: Retrieval QA Chain
const ragChain = RunnableSequence.from([
  {
    context: retriever.pipe(formatDocumentsWithSource),
    question: new RunnablePassthrough(),
  },
  prompt,
  model,
  new StringOutputParser(),
]);

// --- 2. MCP Server Setup ---

const server = new McpServer({
  name: "weatherlib-agent",
  version: "1.0.0",
});

server.tool(
  "ask_weatherlib",
  { 
    question: z.string().describe(t.toolDescription) 
  },
  async ({ question }) => {
    console.error(`\n${t.logRequestReceived} "${question}"`);
    console.error(t.logThinking);

    try {
      const answer = await ragChain.invoke(question);
      
      console.error(t.logResponseReady);
      
      const formattedAnswer = `${t.responseHeader}\n\n${answer}`;

      return {
        content: [{ type: "text", text: formattedAnswer }],
      };
    } catch (error) {
      console.error(t.logError, error);
      return {
        content: [{ type: "text", text: t.responseError }],
        isError: true,
      };
    }
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
