import { appDataDir, join } from "@tauri-apps/api/path";
import { convertFileSrc } from "@tauri-apps/api/core";
import { BaseDirectory, mkdir, writeFile } from "@tauri-apps/plugin-fs";

const DIR = "images";
const EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/svg+xml": "svg",
};

export function isImageFile(file: File): boolean {
  return file.type in EXTENSIONS;
}

// Stores the image in the app data directory and returns a URL the webview can load.
export async function saveImage(file: File): Promise<string> {
  await mkdir(DIR, { baseDir: BaseDirectory.AppData, recursive: true });
  const name = `${crypto.randomUUID()}.${EXTENSIONS[file.type] ?? "png"}`;
  await writeFile(`${DIR}/${name}`, new Uint8Array(await file.arrayBuffer()), {
    baseDir: BaseDirectory.AppData,
  });
  return convertFileSrc(await join(await appDataDir(), DIR, name));
}
