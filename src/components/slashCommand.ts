import { Extension } from "@tiptap/core";
import { ReactRenderer } from "@tiptap/react";
import Suggestion, { type SuggestionProps } from "@tiptap/suggestion";
import { computePosition, flip, offset, shift, size } from "@floating-ui/dom";
import { openNewNote } from "../services/windows";
import { SlashMenu, type SlashItem, type SlashMenuHandle } from "./SlashMenu";

const ITEMS: SlashItem[] = [
  {
    title: "Text",
    description: "Plain paragraph",
    glyph: "T",
    keywords: ["paragraph", "plain"],
    run: (editor, range) => editor.chain().focus().deleteRange(range).setParagraph().run(),
  },
  {
    title: "Heading 1",
    description: "Large section heading",
    glyph: "H1",
    keywords: ["h1", "title"],
    run: (editor, range) =>
      editor.chain().focus().deleteRange(range).setNode("heading", { level: 1 }).run(),
  },
  {
    title: "Heading 2",
    description: "Medium section heading",
    glyph: "H2",
    keywords: ["h2", "subtitle"],
    run: (editor, range) =>
      editor.chain().focus().deleteRange(range).setNode("heading", { level: 2 }).run(),
  },
  {
    title: "Heading 3",
    description: "Small section heading",
    glyph: "H3",
    keywords: ["h3"],
    run: (editor, range) =>
      editor.chain().focus().deleteRange(range).setNode("heading", { level: 3 }).run(),
  },
  {
    title: "Bullet list",
    description: "Simple bulleted list",
    glyph: "•",
    keywords: ["ul", "unordered"],
    run: (editor, range) => editor.chain().focus().deleteRange(range).toggleBulletList().run(),
  },
  {
    title: "Numbered list",
    description: "List with numbering",
    glyph: "1.",
    keywords: ["ol", "ordered"],
    run: (editor, range) => editor.chain().focus().deleteRange(range).toggleOrderedList().run(),
  },
  {
    title: "Checklist",
    description: "Track tasks with checkboxes",
    glyph: "☑",
    keywords: ["todo", "task", "checkbox"],
    run: (editor, range) => editor.chain().focus().deleteRange(range).toggleTaskList().run(),
  },
  {
    title: "Quote",
    description: "Capture a quotation",
    glyph: "”",
    keywords: ["blockquote"],
    run: (editor, range) => editor.chain().focus().deleteRange(range).toggleBlockquote().run(),
  },
  {
    title: "Code block",
    description: "Monospaced code snippet",
    glyph: "</>",
    keywords: ["pre", "snippet"],
    run: (editor, range) => editor.chain().focus().deleteRange(range).toggleCodeBlock().run(),
  },
  {
    title: "Divider",
    description: "Visually separate sections",
    glyph: "—",
    keywords: ["hr", "line", "separator"],
    run: (editor, range) => editor.chain().focus().deleteRange(range).setHorizontalRule().run(),
  },
  {
    title: "New note",
    description: "Open another sticky note",
    glyph: "+",
    keywords: ["sticky", "create", "window", "add"],
    run: (editor, range) => {
      editor.chain().focus().deleteRange(range).run();
      void openNewNote();
    },
  },
];

function place(anchor: SuggestionProps<SlashItem>, element: HTMLElement): void {
  const rect = anchor.clientRect?.();
  if (!rect) return;
  void computePosition({ getBoundingClientRect: () => rect }, element, {
    strategy: "fixed",
    placement: "bottom-start",
    middleware: [
      offset(6),
      flip(),
      shift({ padding: 8 }),
      size({
        padding: 8,
        apply: ({ availableHeight, elements }) => {
          elements.floating.style.maxHeight = `${Math.max(120, availableHeight)}px`;
        },
      }),
    ],
  }).then(({ x, y }) => {
    element.style.left = `${x}px`;
    element.style.top = `${y}px`;
  });
}

export const SlashCommand = Extension.create({
  name: "slashCommand",

  addProseMirrorPlugins() {
    return [
      Suggestion<SlashItem, SlashItem>({
        editor: this.editor,
        char: "/",
        startOfLine: false,
        items: ({ query }) => {
          const q = query.toLowerCase().trim();
          if (!q) return ITEMS;
          return ITEMS.filter(
            (item) =>
              item.title.toLowerCase().includes(q) || item.keywords.some((k) => k.includes(q)),
          );
        },
        command: ({ editor, range, props }) => props.run(editor, range),
        render: () => {
          let component: ReactRenderer<SlashMenuHandle> | null = null;

          return {
            onStart: (props) => {
              component = new ReactRenderer(SlashMenu, { props, editor: props.editor });
              Object.assign(component.element.style, {
                position: "fixed",
                top: "0",
                left: "0",
                zIndex: "50",
              });
              document.body.appendChild(component.element);
              place(props, component.element);
            },
            onUpdate: (props) => {
              component?.updateProps(props);
              if (component) place(props, component.element);
            },
            onKeyDown: ({ event }) => component?.ref?.onKeyDown(event) ?? false,
            onExit: () => {
              component?.element.remove();
              component?.destroy();
              component = null;
            },
          };
        },
      }),
    ];
  },
});
