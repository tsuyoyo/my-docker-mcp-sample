import { HuggingFaceTransformersEmbeddings } from "@langchain/community/embeddings/hf_transformers";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import { DirectoryLoader } from "langchain/document_loaders/fs/directory";
import { TextLoader } from "langchain/document_loaders/fs/text";
import { connect } from "@lancedb/lancedb";
import { LanceDB } from "@langchain/community/vectorstores/lancedb";
import * as path from "path";
import * as fs from "fs";
import { fileURLToPath } from "url";
import { Document } from "@langchain/core/documents";
import { t, fmt } from "./i18n.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function run() {
  console.log(t.ingestStart);

  // Locate the repository root / リポジトリルートの特定
  const rootDir = path.resolve(__dirname, "../../");
  console.log(`${t.ingestTargetDir} ${rootDir}`);

  // 1. Load files / ファイルの読み込み
  const loader = new DirectoryLoader(rootDir, {
    ".md": (path) => new TextLoader(path),
    ".go": (path) => new TextLoader(path),
  });

  const rawDocs = await loader.load();

  // Filter out: agent dir, .git, node_modules, dotfiles / 除外フィルタ
  const docs = rawDocs.filter((doc) => {
    const relPath = path.relative(rootDir, doc.metadata.source);
    return (
      !relPath.startsWith("agent") &&
      !relPath.startsWith(".git") &&
      !relPath.includes("node_modules") &&
      !path.basename(doc.metadata.source).startsWith(".")
    );
  });

  // Convert paths to relative (easier for LLM to understand) / メタデータの相対パス化
  docs.forEach((doc) => {
    doc.metadata.source = path.relative(rootDir, doc.metadata.source);
  });

  console.log(`${t.ingestFileCount} ${docs.length}`);

  // 2. Language-aware splitting / 言語別の高度な分割
  const goDocs = docs.filter((d) => d.metadata.source.endsWith(".go"));
  const mdDocs = docs.filter((d) => d.metadata.source.endsWith(".md"));
  const otherDocs = docs.filter(
    (d) => !d.metadata.source.endsWith(".go") && !d.metadata.source.endsWith(".md")
  );

  let splitDocs: Document[] = [];

  // Go files: structure-aware splitting / Goファイル: 構造を意識した分割
  if (goDocs.length > 0) {
    const goSplitter = RecursiveCharacterTextSplitter.fromLanguage("go", {
      chunkSize: 1000,
      chunkOverlap: 200,
    });
    const splitGoDocs = await goSplitter.splitDocuments(goDocs);
    splitDocs = splitDocs.concat(splitGoDocs);
    console.log(fmt(t.ingestGoSplit, { count: splitGoDocs.length }));
  }

  // Markdown files: generic splitter / Markdownファイル: 汎用Splitterを使用
  if (mdDocs.length > 0) {
    const mdSplitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });
    const splitMdDocs = await mdSplitter.splitDocuments(mdDocs);
    splitDocs = splitDocs.concat(splitMdDocs);
    console.log(fmt(t.ingestMdSplit, { count: splitMdDocs.length }));
  }

  // Other file types / その他のファイル
  if (otherDocs.length > 0) {
    const genericSplitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });
    splitDocs = splitDocs.concat(await genericSplitter.splitDocuments(otherDocs));
  }

  // 3. Persist to vector DB (LanceDB) / ベクトルDB保存
  const dbPath = path.join(__dirname, "../data/lancedb");
  if (!fs.existsSync(path.dirname(dbPath))) {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  console.log(`${t.ingestDbPath} ${dbPath}`);
  const db = await connect(dbPath);
  
  // Overwrite existing table if any.
  // Note: we create the table directly and pass it to the LangChain LanceDB wrapper.
  const table = await db.createTable(
    "vectors",
    [{ vector: Array(384).fill(0), text: "placeholder", source: "placeholder" }],
    { mode: "overwrite" }
  );
  
  // Local embedding model (Xenova/all-MiniLM-L6-v2) / ローカルモデル使用
  const embeddings = new HuggingFaceTransformersEmbeddings({
    modelName: "Xenova/all-MiniLM-L6-v2",
  });

  // 4. Metadata cleansing (LanceDB workaround)
  // Nested objects (e.g. loc) cause errors on save, so remove or stringify them.
  splitDocs.forEach((doc) => {
    // Remove unnecessary loc (line number info)
    if (doc.metadata.loc) {
      delete doc.metadata.loc;
    }
    // Stringify any remaining object values
    for (const key in doc.metadata) {
      if (typeof doc.metadata[key] === 'object' && doc.metadata[key] !== null) {
         doc.metadata[key] = JSON.stringify(doc.metadata[key]);
      }
    }
  });

  await LanceDB.fromDocuments(
    splitDocs,
    embeddings,
    { table }
  );

  console.log(t.ingestComplete);
}

run().catch((err) => {
  console.error(t.ingestError, err);
  process.exit(1);
});
