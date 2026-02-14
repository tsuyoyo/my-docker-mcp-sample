import ja from "./locales/ja.js";
import en from "./locales/en.js";

/**
 * Supported locale codes.
 */
export type Locale = "ja" | "en";

/**
 * Shape of a locale message catalog.
 * Every locale file must provide all of these keys.
 */
export interface LocaleMessages {
  // MCP Server (index.ts)
  systemPrompt: string;
  humanPrompt: string;
  toolDescription: string;
  logRequestReceived: string;
  logThinking: string;
  logResponseReady: string;
  logError: string;
  responseHeader: string;
  responseError: string;

  // Ingest (ingest.ts)
  ingestStart: string;
  ingestTargetDir: string;
  ingestFileCount: string;
  ingestGoSplit: string;
  ingestMdSplit: string;
  ingestDbPath: string;
  ingestComplete: string;
  ingestError: string;
}

const locales: Record<Locale, LocaleMessages> = { ja, en };

/**
 * Resolve the active locale from the LANG environment variable.
 *
 * Priority:
 *   1. `AGENT_LANG` env var  (explicit override, e.g. "en" or "ja")
 *   2. Default: "ja"
 */
function resolveLocale(): Locale {
  const raw = (process.env.AGENT_LANG ?? "ja").toLowerCase().trim();
  if (raw === "en" || raw === "ja") {
    return raw;
  }
  // Fallback: if the value starts with "en" (e.g. "en-US"), treat as English
  if (raw.startsWith("en")) {
    return "en";
  }
  return "ja";
}

/** Current locale code */
export const currentLocale: Locale = resolveLocale();

/** Resolved message catalog for the current locale */
export const t: LocaleMessages = locales[currentLocale];

/**
 * Simple template interpolation helper.
 * Replaces `{key}` placeholders in a template string with the values
 * provided in the `vars` object.
 *
 * @example
 * fmt("Hello {name}!", { name: "World" }) // => "Hello World!"
 */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    vars[key] !== undefined ? String(vars[key]) : `{${key}}`
  );
}
