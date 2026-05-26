import { useEffect, useRef } from "react";
import { useEditor, useEditorState, EditorContent } from "@tiptap/react";
import { TIPTAP_EXTENSIONS, STRUCTURAL_NODES } from "../../lib/tiptap.js";

export function ChatInput({ onSend, disabled = false }) {
  const editorRef   = useRef(null);
  const onSendRef   = useRef(onSend);
  const disabledRef = useRef(disabled);

  useEffect(() => { onSendRef.current = onSend; }, [onSend]);
  useEffect(() => { disabledRef.current = disabled; }, [disabled]);

  const editor = useEditor({
    extensions: TIPTAP_EXTENSIONS,
    content: "",
    editorProps: {
      attributes: { class: "chat-editor" },
      handleKeyDown(view, event) {
        if (event.key !== "Enter" || event.shiftKey) return false;
        if (disabledRef.current) { event.preventDefault(); return true; }

        const { $from } = view.state.selection;
        for (let depth = $from.depth; depth > 0; depth--) {
          if (STRUCTURAL_NODES.has($from.node(depth).type.name)) {
            return false;
          }
        }

        const ed = editorRef.current;
        if (!ed || ed.isEmpty) return false;

        event.preventDefault();
        const html = ed.getHTML();
        onSendRef.current(html);
        ed.commands.clearContent(true);
        ed.commands.focus();
        return true;
      },
    },
  });

  useEffect(() => { editorRef.current = editor; }, [editor]);

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!disabled);
  }, [editor, disabled]);

  const isEmpty = useEditorState({
    editor,
    selector: ({ editor }) => !editor || editor.isEmpty,
  }) ?? true;

  const handleSendClick = () => {
    if (disabled) return;
    const ed = editorRef.current;
    if (!ed || ed.isEmpty) return;
    onSendRef.current(ed.getHTML());
    ed.commands.clearContent(true);
    ed.commands.focus();
  };

  const placeholder = disabled
    ? "Aguardando resposta…"
    : "Pergunte algo ou envie um documento…";

  return (
    <div className={`input-area ${disabled ? "input-area--disabled" : ""}`}>
      <div className="input-bar">
        <div className="chat-editor-wrap">
          {isEmpty && (
            <span className="chat-editor-placeholder">{placeholder}</span>
          )}
          <EditorContent editor={editor} />
        </div>
        <div className="input-actions">
          <button
            className="send-btn"
            onClick={handleSendClick}
            disabled={isEmpty || disabled}
            aria-label={disabled ? "Enviando…" : "Enviar"}
            aria-busy={disabled || undefined}
          >
            {disabled ? <span className="spinner" aria-hidden="true" /> : "↑"}
          </button>
        </div>
      </div>
    </div>
  );
}
