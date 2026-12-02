import { useEditorState, type Editor } from "@tiptap/react";
import { useState, type ReactNode } from "react";

interface ButtonProps {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
}

function ToolbarButton({ label, active, onClick, children }: ButtonProps): React.JSX.Element {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      // Keep focus in the editor so the selection survives the click.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`grid h-6 min-w-6 place-items-center rounded-md px-1.5 text-xs transition-colors hover:bg-(--hover) ${
        active ? "bg-(--hover) text-(--accent)" : "text-(--fg)"
      }`}
    >
      {children}
    </button>
  );
}

// Floating selection toolbar, shown by the BubbleMenu wrapper in NoteEditor.
export function EditorToolbar({ editor }: { editor: Editor }): React.JSX.Element {
  const [linkUrl, setLinkUrl] = useState<string | null>(null);

  const active = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      code: e.isActive("code"),
      link: e.isActive("link"),
      bulletList: e.isActive("bulletList"),
      orderedList: e.isActive("orderedList"),
      taskList: e.isActive("taskList"),
    }),
  });

  const applyLink = (): void => {
    const url = (linkUrl ?? "").trim();
    const chain = editor.chain().focus().extendMarkRange("link");
    if (url === "") chain.unsetLink().run();
    else chain.setLink({ href: /^[a-z][a-z0-9+.-]*:/i.test(url) ? url : `https://${url}` }).run();
    setLinkUrl(null);
  };

  if (linkUrl !== null) {
    return (
      <div className="flex w-60 items-center gap-1 p-1">
        <input
          autoFocus
          value={linkUrl}
          placeholder="Paste a link…"
          onChange={(e) => setLinkUrl(e.target.value)}
          onBlur={() => setLinkUrl(null)}
          onKeyDown={(e) => {
            if (e.key === "Enter") applyLink();
            if (e.key === "Escape") {
              setLinkUrl(null);
              editor.commands.focus();
            }
          }}
          className="h-6 min-w-0 flex-1 bg-transparent px-2 text-xs text-(--fg) outline-none placeholder:text-(--muted)"
        />
        <ToolbarButton label="Apply link" onClick={applyLink}>
          ↵
        </ToolbarButton>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-0.5 p-1">
      <ToolbarButton
        label="Bold (⌘B)"
        active={active.bold}
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <b>B</b>
      </ToolbarButton>
      <ToolbarButton
        label="Italic (⌘I)"
        active={active.italic}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <i className="font-serif">I</i>
      </ToolbarButton>
      <ToolbarButton
        label="Underline (⌘U)"
        active={active.underline}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
      >
        <u>U</u>
      </ToolbarButton>
      <ToolbarButton
        label="Strikethrough"
        active={active.strike}
        onClick={() => editor.chain().focus().toggleStrike().run()}
      >
        <s>S</s>
      </ToolbarButton>
      <ToolbarButton
        label="Code"
        active={active.code}
        onClick={() => editor.chain().focus().toggleCode().run()}
      >
        <span className="font-mono">{"</>"}</span>
      </ToolbarButton>
      <span className="mx-0.5 h-4 w-px bg-(--line)" />
      <ToolbarButton
        label="Bullet list"
        active={active.bulletList}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      >
        •
      </ToolbarButton>
      <ToolbarButton
        label="Numbered list"
        active={active.orderedList}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      >
        1.
      </ToolbarButton>
      <ToolbarButton
        label="Checklist"
        active={active.taskList}
        onClick={() => editor.chain().focus().toggleTaskList().run()}
      >
        ☑
      </ToolbarButton>
      <span className="mx-0.5 h-4 w-px bg-(--line)" />
      <ToolbarButton
        label="Link"
        active={active.link}
        onClick={() => setLinkUrl(editor.getAttributes("link").href ?? "")}
      >
        Link
      </ToolbarButton>
    </div>
  );
}
