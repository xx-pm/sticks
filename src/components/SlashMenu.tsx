import type { Editor, Range } from "@tiptap/core";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

export interface SlashItem {
  title: string;
  description: string;
  glyph: string;
  keywords: string[];
  run: (editor: Editor, range: Range) => void;
}

export interface SlashMenuHandle {
  onKeyDown: (event: KeyboardEvent) => boolean;
}

interface Props {
  items: SlashItem[];
  command: (item: SlashItem) => void;
}

export const SlashMenu = forwardRef<SlashMenuHandle, Props>(function SlashMenu(
  { items, command },
  ref,
) {
  const [selected, setSelected] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => setSelected(0), [items]);

  useEffect(() => {
    listRef.current
      ?.querySelector('[data-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  useImperativeHandle(ref, () => ({
    onKeyDown: (event) => {
      if (items.length === 0) return false;
      if (event.key === "ArrowDown") {
        setSelected((s) => (s + 1) % items.length);
        return true;
      }
      if (event.key === "ArrowUp") {
        setSelected((s) => (s - 1 + items.length) % items.length);
        return true;
      }
      if (event.key === "Enter") {
        command(items[selected]);
        return true;
      }
      return false;
    },
  }));

  return (
    <div
      ref={listRef}
      // Keeps the editor focused while clicking inside the menu.
      onMouseDown={(e) => e.preventDefault()}
      className="w-56 overflow-y-auto rounded-xl bg-(--pop-bg) p-1 text-(--fg) shadow-xl ring-1 ring-black/10 dark:ring-white/10"
    >
      {items.length === 0 ? (
        <div className="px-2 py-1.5 text-xs text-(--muted)">No results</div>
      ) : (
        items.map((item, i) => (
          <button
            key={item.title}
            type="button"
            data-selected={i === selected}
            onMouseEnter={() => setSelected(i)}
            onClick={() => command(item)}
            className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left ${
              i === selected ? "bg-(--hover)" : ""
            }`}
          >
            <span className="grid size-7 shrink-0 place-items-center rounded-md bg-(--hover) text-xs font-medium text-(--muted)">
              {item.glyph}
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] leading-tight">{item.title}</span>
              <span className="block truncate text-[11px] leading-tight text-(--muted)">
                {item.description}
              </span>
            </span>
          </button>
        ))
      )}
    </div>
  );
});
