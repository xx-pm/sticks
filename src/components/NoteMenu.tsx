import { useEffect, useState } from "react";
import { listNotes } from "../services/notes";
import { isLaunchAtLoginEnabled, setLaunchAtLogin } from "../services/settings";
import { reopenNote } from "../services/windows";
import type { StickyNote as NoteData } from "../types/note";
import { DotsIcon, TrashIcon } from "./icons";

function preview(note: NoteData): string {
  const text = JSON.stringify(note.content).match(/"text":"([^"]*)"/)?.[1];
  return text ? text.slice(0, 28) : "Empty note";
}

export function NoteMenu({ onDelete }: { onDelete: () => void }): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const [closedNotes, setClosedNotes] = useState<NoteData[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [launchAtLogin, setLaunchAtLoginState] = useState(false);

  const toggleLaunchAtLogin = (): void => {
    const next = !launchAtLogin;
    setLaunchAtLoginState(next);
    setLaunchAtLogin(next).catch((error: unknown) => {
      console.error("Could not change launch at login", error);
      setLaunchAtLoginState(!next);
    });
  };

  useEffect(() => {
    if (!open) {
      setConfirmDelete(false);
      return;
    }
    void isLaunchAtLoginEnabled().then(setLaunchAtLoginState).catch(console.error);
    void listNotes().then((notes) => setClosedNotes(notes.filter((n) => !n.isOpen)));
  }, [open]);

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Note menu"
        onClick={() => setOpen((v) => !v)}
        className="grid size-6 place-items-center rounded-md text-(--muted) transition-colors hover:bg-(--hover) hover:text-(--fg)"
      >
        <DotsIcon />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-7 z-20 w-52 rounded-xl bg-(--pop-bg) p-1.5 text-xs text-(--fg) shadow-xl ring-1 ring-black/10 dark:ring-white/10">
            {closedNotes.length > 0 && (
              <div className="mb-1 border-b border-(--line) pb-1">
                <div className="px-2 pb-1 pt-0.5 text-[10px] font-medium uppercase tracking-wide text-(--muted)">
                  Closed notes
                </div>
                {closedNotes.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      void reopenNote(n);
                    }}
                    className="block w-full truncate rounded-md px-2 py-1.5 text-left hover:bg-(--hover)"
                  >
                    {preview(n)}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              role="switch"
              aria-checked={launchAtLogin}
              onClick={toggleLaunchAtLogin}
              className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left hover:bg-(--hover)"
            >
              Open at login
              <span
                className={`relative h-4 w-7 rounded-full transition-colors ${launchAtLogin ? "bg-(--accent)" : "bg-(--line)"}`}
              >
                <span
                  className={`absolute top-0.5 size-3 rounded-full bg-white shadow transition-all ${launchAtLogin ? "left-3.5" : "left-0.5"}`}
                />
              </span>
            </button>
            <div className="px-2 pb-1 pt-0.5 text-[10px] text-(--muted)">Bring to front: ⌘⌥Q</div>
            <div className="my-1 border-t border-(--line)" />
            <button
              type="button"
              onClick={() => (confirmDelete ? onDelete() : setConfirmDelete(true))}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-red-500 hover:bg-red-500/10"
            >
              <TrashIcon />
              {confirmDelete ? "Click again to delete" : "Delete note"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
