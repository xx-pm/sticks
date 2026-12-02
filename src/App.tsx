import { listen } from "@tauri-apps/api/event";
import { useEffect } from "react";
import { StickyNote } from "./components/StickyNote";
import { createNote, listNotes } from "./services/notes";
import { openNewNote, openNoteWindow } from "./services/windows";

let restored: Promise<void> | null = null;

async function reopenLatestNote(): Promise<void> {
  const notes = await listNotes();
  if (notes.length === 0) {
    await openNoteWindow(await createNote());
    return;
  }
  const latest = [...notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
  await openNoteWindow({ ...latest, isOpen: true });
}

// Runs once per app start (guarded against React StrictMode's double effect).
function restoreNotes(): Promise<void> {
  restored ??= (async () => {
    const notes = await listNotes();
    if (notes.length === 0) {
      await openNoteWindow(await createNote());
      return;
    }
    const open = notes.filter((n) => n.isOpen);
    if (open.length > 0) {
      await Promise.all(open.map(openNoteWindow));
      return;
    }
    // Everything was closed: reopen the most recent note so the app is never invisible.
    const latest = [...notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
    await openNoteWindow({ ...latest, isOpen: true });
  })();
  return restored;
}

// Hidden "main" window: restores note windows on startup, handles the app menu's "New Note",
// and keeps the app alive when all notes are closed.
function Coordinator(): null {
  useEffect(() => {
    restoreNotes().catch(console.error);
    const unlisten = [
      listen("menu-new-note", () => void openNewNote()),
      listen("reopen-notes", () => void reopenLatestNote().catch(console.error)),
    ];
    return () => unlisten.forEach((p) => void p.then((fn) => fn()));
  }, []);
  return null;
}

export default function App(): React.JSX.Element | null {
  const noteId = new URLSearchParams(window.location.search).get("note");
  return noteId ? <StickyNote id={noteId} /> : <Coordinator />;
}
