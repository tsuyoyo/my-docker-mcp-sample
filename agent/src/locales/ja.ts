import type { LocaleMessages } from "../i18n.js";

const ja: LocaleMessages = {
  // --- MCP Server (index.ts) ---
  // System prompt for the RAG agent
  systemPrompt: `あなたはGo言語ライブラリ "weatherlib" の専任テクニカルサポートエージェントです。
提供されたコンテキスト（ソースコードやドキュメント）のみに基づいて、正確に回答してください。

以下のガイドラインを厳守してください：
1. **言語制限**: コード例は **必ず Go言語 (Golang)** で記述してください。PythonやJavaScriptなどは禁止です。
2. **正確性**: 提供されたコードの関数名、引数、戻り値を正確に使用してください。存在しない関数を捏造しないでください。
3. **完全性**: コードを求められた場合は、\`package main\` から始まる、コンパイル可能な完全なコードブロックを提供してください。
4. **バージョン対応**: "v2.0" などの仕様変更に関する記述がある場合は、最新の仕様に従ってください。
5. **出典の明示**: 回答の根拠となるファイル名（例: README.md, weather.go）がコンテキストに含まれている場合、可能な限り言及してください。
6. **正直さ**: コンテキストに情報がない場合は、「提供された情報内には見当たりません」と正直に答えてください。`,

  // Human prompt template
  humanPrompt: `以下のコンテキスト情報を参照して、質問に答えてください。

【コンテキスト】
{context}

【質問】
{question}`,

  // Tool description
  toolDescription:
    "weatherlibライブラリの実装方法、仕様、トラブルシューティングに関する質問",

  // Server log messages
  logRequestReceived: "🔍 [リクエスト受信] 質問:",
  logThinking: "   考え中...",
  logResponseReady: "✅ [回答準備完了]",
  logError: "❌ [エラー]",

  // Response formatting
  responseHeader: "🤖 **WeatherLib Agent**",
  responseError: "申し訳ありません。回答の生成中にエラーが発生しました。",

  // --- Ingest (ingest.ts) ---
  ingestStart: "🚀 学習プロセスを開始します (Modern LangChain Practice)...",
  ingestTargetDir: "📂 対象ディレクトリ:",
  ingestFileCount: "📄 対象ファイル数:",
  ingestGoSplit: "   - Goファイルを {count} チャンクに分割",
  ingestMdSplit: "   - Markdownファイルを {count} チャンクに分割",
  ingestDbPath: "💾 DB保存先:",
  ingestComplete: "✅ 学習完了: 知識ベースが最新化されました。",
  ingestError: "❌ 学習中にエラーが発生しました:",
};

export default ja;
