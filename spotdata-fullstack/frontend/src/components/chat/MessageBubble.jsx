import { useEffect, useMemo } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import {
  TIPTAP_EXTENSIONS,
  hasCustomCardMarkup,
  markdownToHtml,
} from "../../lib/tiptap.js";

export function MessageBubble({ content, streaming = false }) {
  const safeContent = content || "";
  const isCard      = useMemo(() => hasCustomCardMarkup(safeContent), [safeContent]);

  const htmlContent = useMemo(() => {
    if (!safeContent || isCard) return safeContent;
    return markdownToHtml(safeContent);
  }, [safeContent, isCard]);

  const editor = useEditor({
    extensions:        TIPTAP_EXTENSIONS,
    content:           htmlContent,
    editable:          false,
    immediatelyRender: false,
    editorProps: {
      attributes: { class: "bubble-body" },
    },
  }, []);

  useEffect(() => {
    if (!editor || isCard) return;
    if (editor.getHTML() === htmlContent) return;
    editor.commands.setContent(htmlContent, false);
  }, [editor, htmlContent, isCard]);

  if (isCard) {
    return (
      <div className="bubble" dangerouslySetInnerHTML={{ __html: safeContent }} />
    );
  }

  const hasContent = htmlContent && htmlContent.trim().length > 0;

  if (streaming && !hasContent) {
    return (
      <div className="bubble bubble--streaming">
        <div className="typing" aria-label="Assistente digitando">
          <span /><span /><span />
        </div>
      </div>
    );
  }

  return (
    <div className={`bubble ${streaming ? "bubble--streaming" : ""}`}>
      <EditorContent editor={editor} />
      {streaming && <span className="bubble-cursor" aria-hidden="true" />}
    </div>
  );
}
