import StarterKit from "@tiptap/starter-kit";
import Highlight from "@tiptap/extension-highlight";
import { marked } from "marked";

export const TIPTAP_EXTENSIONS = [StarterKit, Highlight];

export const STRUCTURAL_NODES = new Set([
  "listItem", "orderedList", "bulletList",
  "blockquote", "codeBlock", "taskItem", "taskList",
]);

marked.setOptions({ gfm: true, breaks: true });

const HIGHLIGHT_RE = /==([^=\n]+?)==/g;

const SINGLE_P_RE = /^<p[^>]*>([\s\S]*)<\/p>$/i;

function preprocess(input) {
  const trimmed = input.trim();
  const match   = trimmed.match(SINGLE_P_RE);
  const body    = match && !/<\/?p\b/i.test(match[1]) ? match[1] : trimmed;
  return body.replace(HIGHLIGHT_RE, "<mark>$1</mark>");
}

export function markdownToHtml(input = "") {
  if (typeof input !== "string" || !input.trim()) return "";
  try {
    return marked.parse(preprocess(input)).trim();
  } catch {
    return input;
  }
}

const CARD_RE = /\b(result-card|results-list)\b/;
export const hasCustomCardMarkup = (html = "") => CARD_RE.test(html);
