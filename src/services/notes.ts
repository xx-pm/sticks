import {
  BaseDirectory,
  mkdir,
  readDir,
  readTextFile,
  remove,
  rename,
  writeTextFile,
} from "@tauri-apps/plugin-fs";
import type { StickyNote } from "../types/note";

// One file per note: every note window writes only its own file, so windows never overwrite each other.
const DIR = "notes";
const opts = { baseDir: BaseDirectory.AppData };

const filePath = (id: string): string => `${DIR}/${id}.json`;

export async function listNotes(): Promise<StickyNote[]> {
  await mkdir(DIR, { ...opts, recursive: true });
  const entries = await readDir(DIR, opts);
  const notes = await Promise.all(
    entries
      .filter((e) => e.isFile && e.name.endsWith(".json"))
      .map(async (e) => {
        try {
          return JSON.parse(await readTextFile(`${DIR}/${e.name}`, opts)) as StickyNote;
        } catch (error) {
          console.error(`Skipping unreadable note file ${e.name}`, error);
          return null;
        }
      }),
  );
  return notes.filter((n): n is StickyNote => n !== null);
}

export async function loadNote(id: string): Promise<StickyNote> {
  return JSON.parse(await readTextFile(filePath(id), opts)) as StickyNote;
}

export async function saveNote(note: StickyNote): Promise<void> {
  const target = filePath(note.id);
  const tmp = `${target}.tmp`;
  await writeTextFile(tmp, JSON.stringify(note, null, 2), opts);
  await rename(tmp, target, {
    oldPathBaseDir: BaseDirectory.AppData,
    newPathBaseDir: BaseDirectory.AppData,
  });
}

export async function createNote(position = { x: 200, y: 150 }): Promise<StickyNote> {
  await mkdir(DIR, { ...opts, recursive: true });
  const now = new Date().toISOString();
  const note: StickyNote = {
    id: crypto.randomUUID(),
    content: { type: "doc", content: [{ type: "paragraph" }] },
    position,
    size: { width: 320, height: 400 },
    isOpen: true,
    createdAt: now,
    updatedAt: now,
  };
  await saveNote(note);
  return note;
}

export async function deleteNote(id: string): Promise<void> {
  await remove(filePath(id), opts);
}
