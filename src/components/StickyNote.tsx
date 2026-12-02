import { listen } from "@tauri-apps/api/event";
import { getCurrentWindow } from "@tauri-apps/api/window";
import type { JSONContent } from "@tiptap/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAutosave } from "../hooks/useAutosave";
import { useTheme } from "../hooks/useTheme";
import { deleteNote, loadNote, saveNote } from "../services/notes";
import { openNewNote } from "../services/windows";
import type { StickyNote as NoteData } from "../types/note";
import { CloseIcon, MoonIcon, PlusIcon, SunIcon } from "./icons";
import { NoteEditor } from "./NoteEditor";
import { NoteMenu } from "./NoteMenu";

const iconButton =
  "grid size-6 place-items-center rounded-md text-(--muted) transition-colors hover:bg-(--hover) hover:text-(--fg)";

export function StickyNote({ id }: { id: string }): React.JSX.Element | null {
  const [note, setNote] = useState<NoteData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [theme, toggleTheme] = useTheme();
  const noteRef = useRef<NoteData | null>(null);
  const deleted = useRef(false);

  const save = useCallback(
    (n: NoteData): Promise<void> => (deleted.current ? Promise.resolve() : saveNote(n)),
    [],
  );
  const { flush } = useAutosave(note, save);

  useEffect(() => {
    noteRef.current = note;
  }, [note]);

  useEffect(() => {
    loadNote(id)
      .then(setNote)
      .catch((e: unknown) => setError(String(e)));
  }, [id]);

  useEffect(() => {
    const win = getCurrentWindow();
    const unlisten = [
      win.onMoved(async ({ payload }) => {
        const p = payload.toLogical(await win.scaleFactor());
        setNote((n) =>
          n && { ...n, position: { x: Math.round(p.x), y: Math.round(p.y) } },
        );
      }),
      win.onResized(async ({ payload }) => {
        const s = payload.toLogical(await win.scaleFactor());
        setNote((n) =>
          n && { ...n, size: { width: Math.round(s.width), height: Math.round(s.height) } },
        );
      }),
      // Closing the window (not quitting) keeps the note and marks it closed.
      win.onCloseRequested(async () => {
        await flush();
        if (noteRef.current && !deleted.current) {
          await saveNote({ ...noteRef.current, isOpen: false });
        }
      }),
      // On quit the backend asks every note to save first; destroy() skips the close handler, so isOpen stays true.
      listen("app-quit", async () => {
        await flush();
        await win.destroy();
      }),
    ];
    return () => unlisten.forEach((p) => void p.then((fn) => fn()));
  }, [flush]);

  const updateContent = useCallback((content: JSONContent): void => {
    setNote((n) => n && { ...n, content, updatedAt: new Date().toISOString() });
  }, []);

  const removeNote = async (): Promise<void> => {
    await flush();
    deleted.current = true;
    await deleteNote(id);
    await getCurrentWindow().destroy();
  };

  if (error) return <div className="p-3 text-xs text-red-500">Could not load note: {error}</div>;
  if (!note) return null;

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-(--line) bg-(--note-bg)">
      <div
        data-tauri-drag-region
        className="flex h-9 shrink-0 select-none items-center justify-end px-2"
      >
        <div className="flex items-center gap-0.5 opacity-0 transition-opacity duration-150 focus-within:opacity-100 group-hover:opacity-100">
          <button
            type="button"
            aria-label="New note"
            title="New note (⌘N)"
            onClick={() => void openNewNote()}
            className={iconButton}
          >
            <PlusIcon />
          </button>
          <button
            type="button"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
            onClick={toggleTheme}
            className={iconButton}
          >
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
          </button>
          <NoteMenu onDelete={() => void removeNote()} />
          <button
            type="button"
            aria-label="Close note"
            onClick={() => void getCurrentWindow().close()}
            className={iconButton}
          >
            <CloseIcon />
          </button>
        </div>
      </div>
      <NoteEditor initialContent={note.content} onChange={updateContent} />
    </div>
  );
}
