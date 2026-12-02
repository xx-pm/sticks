import type { JSONContent } from "@tiptap/react";

export interface StickyNote {
  id: string;
  content: JSONContent;
  position: { x: number; y: number };
  size: { width: number; height: number };
  isOpen: boolean;
  createdAt: string;
  updatedAt: string;
}
