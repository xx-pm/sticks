import { WebviewWindow, getAllWebviewWindows } from "@tauri-apps/api/webviewWindow";
import type { StickyNote } from "../types/note";
import { createNote, saveNote } from "./notes";

export async function openNoteWindow(note: StickyNote): Promise<void> {
  const label = `note-${note.id}`;
  const existing = await WebviewWindow.getByLabel(label);
  if (existing) {
    await existing.setFocus();
    return;
  }
  const win = new WebviewWindow(label, {
    url: `index.html?note=${note.id}`,
    title: "sticks",
    x: note.position.x,
    y: note.position.y,
    width: note.size.width,
    height: note.size.height,
    minWidth: 200,
    minHeight: 160,
    decorations: false,
    transparent: true,
    shadow: true,
    dragDropEnabled: false,
  });
  void win.once("tauri://error", (e) => console.error("Failed to open note window", e));
}

// New notes cascade from the focused note, so repeated creation never stacks windows exactly.
async function cascadeOrigin(): Promise<{ x: number; y: number } | undefined> {
  const windows = (await getAllWebviewWindows()).filter((w) => w.label.startsWith("note-"));
  for (const win of windows) {
    if (await win.isFocused()) {
      const p = (await win.outerPosition()).toLogical(await win.scaleFactor());
      return { x: Math.round(p.x) + 28, y: Math.round(p.y) + 28 };
    }
  }
  return undefined;
}

export async function openNewNote(): Promise<void> {
  await openNoteWindow(await createNote(await cascadeOrigin()));
}

export async function reopenNote(note: StickyNote): Promise<void> {
  const reopened = { ...note, isOpen: true };
  await saveNote(reopened);
  await openNoteWindow(reopened);
}
