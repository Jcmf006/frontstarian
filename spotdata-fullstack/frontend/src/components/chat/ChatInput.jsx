import { useEffect, useRef } from "react";
import { useEditor, useEditorState, EditorContent } from "@tiptap/react";
import { TIPTAP_EXTENSIONS, STRUCTURAL_NODES } from "../../lib/tiptap.js";

export function ChatInput({ onSend, onAttach }) {
  const editorRef = useRef(null);
  const onSendRef = useRef(onSend);

  useEffect(() => { onSendRef.current = onSend; }, [onSend]);

  const editor = useEditor({
    extensions: TIPTAP_EXTENSIONS,
    content: "",
    editorProps: {
      attributes: { class: "chat-editor" },
      handleKeyDown(view, event) {
        if (event.key !== "Enter" || event.shiftKey) return false;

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

  const isEmpty = useEditorState({
    editor,
    selector: ({ editor }) => !editor || editor.isEmpty,
  }) ?? true;

  const handleSendClick = () => {
    const ed = editorRef.current;
    if (!ed || ed.isEmpty) return;
    onSendRef.current(ed.getHTML());
    ed.commands.clearContent(true);
    ed.commands.focus();
  };

  return (
    <div className="input-area">
      <div className="input-bar">
        <div className="chat-editor-wrap">
          {isEmpty && (
            <span className="chat-editor-placeholder">
              Pergunte algo ou envie um documento…
            </span>
          )}
          <EditorContent editor={editor} />
        </div>
        <div className="input-actions">
          <button className="attach-btn" aria-label="Anexar" onClick={onAttach}>
            📎
          </button>
          <button
            className="send-btn"
            onClick={handleSendClick}
            disabled={isEmpty}
            aria-label="Enviar"
          >
            ↑
          </button>
        </div>
      </div>
    </div>
  );
}
