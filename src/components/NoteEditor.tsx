import { openUrl } from "@tauri-apps/plugin-opener";
import { EditorContent, useEditor, type JSONContent } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import { Placeholder } from "@tiptap/extensions";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import TaskItem from "@tiptap/extension-task-item";
import TaskList from "@tiptap/extension-task-list";
import { isImageFile, saveImage } from "../services/images";
import { EditorToolbar } from "./EditorToolbar";
import { SlashCommand } from "./slashCommand";

interface Props {
  initialContent: JSONContent;
  onChange: (content: JSONContent) => void;
}

function imagesOf(files: FileList | null | undefined): File[] {
  return Array.from(files ?? []).filter(isImageFile);
}

export function NoteEditor({ initialContent, onChange }: Props): React.JSX.Element | null {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ link: { openOnClick: false, autolink: true } }),
      Image.configure({
        resize: {
          enabled: true,
          directions: ["bottom-right"],
          minWidth: 48,
          minHeight: 48,
          alwaysPreserveAspectRatio: true,
        },
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({
        placeholder: ({ node }) =>
          node.type.name === "heading" ? "Heading" : "Type '/' for commands",
      }),
      SlashCommand,
    ],
    content: initialContent,
    autofocus: "end",
    onUpdate: ({ editor: e }) => onChange(e.getJSON()),
    editorProps: {
      handlePaste: (view, event) => {
        const files = imagesOf(event.clipboardData?.files);
        if (files.length === 0) return false;
        event.preventDefault();
        void insertImages(files, view.state.selection.from);
        return true;
      },
      handleDrop: (view, event) => {
        const files = imagesOf(event.dataTransfer?.files);
        if (files.length === 0) return false;
        event.preventDefault();
        const pos = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos;
        void insertImages(files, pos ?? view.state.selection.from);
        return true;
      },
      handleDOMEvents: {
        click: (_view, event) => {
          const anchor = (event.target as HTMLElement).closest("a");
          if (anchor && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            void openUrl(anchor.href);
          }
          return false;
        },
      },
    },
  });

  async function insertImages(files: File[], pos: number): Promise<void> {
    try {
      for (const file of files) {
        const src = await saveImage(file);
        editor?.chain().focus().insertContentAt(pos, { type: "image", attrs: { src } }).run();
      }
    } catch (error) {
      console.error("Could not insert image", error);
    }
  }

  if (!editor) return null;

  return (
    <div
      className="min-h-0 flex-1 cursor-text overflow-y-auto px-4 pb-3"
      onClick={(e) => {
        if (e.target === e.currentTarget) editor.commands.focus("end");
      }}
    >
      <EditorContent editor={editor} />
      <BubbleMenu
        editor={editor}
        options={{ placement: "top", offset: 8 }}
        appendTo={() => document.body}
      >
        <div className="rounded-lg bg-(--pop-bg) text-(--fg) shadow-xl ring-1 ring-black/10 dark:ring-white/10">
          <EditorToolbar editor={editor} />
        </div>
      </BubbleMenu>
    </div>
  );
}
