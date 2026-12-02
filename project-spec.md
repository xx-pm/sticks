Project Specification — Sticky Notes

1. Overview

A lightweight, minimalistic sticky notes application for macOS.

The application allows users to create multiple independent sticky notes directly on their desktop. Each note is a separate, movable and resizable window containing a rich-text editor.

The primary focus is simplicity, performance, and a distraction-free user experience.

Platform: macOS
Framework: Tauri 2
Frontend: React + TypeScript

⸻

2. Tech Stack

Component	Technology
Desktop Framework	Tauri 2
Frontend	React
Language	TypeScript
Build Tool	Vite
Styling	Tailwind CSS
Rich Text Editor	Tiptap
State Management	React Hooks
Persistence	Local JSON file
Package Manager	pnpm

No backend, authentication, database, or cloud infrastructure is required.

All data is stored locally.

⸻

3. Core Features

3.1 Sticky Notes

Users can:

* Create a new sticky note.
* Open multiple sticky notes simultaneously.
* Move notes freely around the desktop.
* Resize individual notes.
* Close notes without deleting their content.
* Delete notes permanently.
* Change the background color of each note.

Each sticky note is represented by an independent Tauri window.

3.2 Rich Text Editor

Each sticky note contains a rich-text editor powered by Tiptap.

Supported formatting:

* Bold
* Italic
* Underline
* Strikethrough
* Bullet lists
* Numbered lists
* Checklists
* Links
* Paragraphs
* Line breaks

Formatting should be accessible through a minimal toolbar.

The toolbar should remain unobtrusive and preferably appear only when needed.

3.3 Images

Users should be able to insert images into notes.

Supported interactions:

* Paste images from the clipboard.
* Drag and drop images into a note.
* Resize images within the editor.

Images must be stored locally in the application’s data directory.

The note content should reference locally stored images rather than embedding them as Base64 strings.

Priority: Optional enhancement after the initial MVP.

3.4 Autosave

All changes should be saved automatically.

Requirements:

* No manual save button.
* Debounced autosave after editing.
* Persist note content, position, size, and color.
* Restore notes after restarting the application.

Closing a window must not delete the note.

3.5 Window Management

Each note should behave like a lightweight desktop sticky note.

Requirements:

* Independent native windows.
* Frameless window design.
* Draggable window header.
* Resizable windows.
* No unnecessary window controls.
* Remember window positions and dimensions.
* Support multiple notes simultaneously.

Notes should behave as normal macOS windows by default.

An optional “Always on Top” mode may be added later.

⸻

4. User Interface

Design Principles

The UI should be:

* Minimalistic
* Clean
* Lightweight
* Distraction-free
* Fast and responsive

Sticky Note Layout

┌──────────────────────────────┐
│ ⋮⋮                      ⋯  × │
├──────────────────────────────┤
│                              │
│ Meeting Notes                │
│                              │
│ • First item                 │
│ • Second item                │
│   ◦ Nested item              │
│                              │
│ Some bold and italic text.   │
│                              │
│                              │
├──────────────────────────────┤
│ B  I  U  •  1.  ☑  🔗       │
└──────────────────────────────┘

Colors

Provide a small set of predefined note colors:

* Yellow (default)
* Green
* Blue
* Pink
* Purple
* White

Use soft, pastel colors.

Interactions

* Click inside a note to start editing.
* Drag the header to move the window.
* Resize using the window edges.
* Access note settings through a small menu.
* Display formatting options in a compact toolbar.

Avoid unnecessary dialogs and confirmations.

⸻

5. Application Lifecycle

Startup

When the application launches:

1. Load saved notes from local storage.
2. Restore previously open note windows.
3. Restore their positions and dimensions.
4. If no notes exist, create one empty note.

Creating Notes

Users can create notes through:

* A “+” button in the note menu.
* A global keyboard shortcut (future enhancement).
* The macOS application menu.

Closing Notes

Closing a note window:

* Saves its content.
* Closes the window.
* Preserves the note in storage.
* Marks the note as closed.

Deleting a note is a separate action.

Quitting the Application

When the application quits:

* Save all pending changes.
* Persist the open/closed state of each note.
* Restore previously open notes on the next launch.

⸻

6. Data Model

Each sticky note is represented by the following TypeScript interface:

interface StickyNote {
  id: string;
  content: JSONContent;
  color: NoteColor;
  position: {
    x: number;
    y: number;
  };
  size: {
    width: number;
    height: number;
  };
  isOpen: boolean;
  createdAt: string;
  updatedAt: string;
}
type NoteColor =
  | "yellow"
  | "green"
  | "blue"
  | "pink"
  | "purple"
  | "white";

JSONContent refers to Tiptap’s structured editor content format.

Persistence

Store notes in a JSON file within the macOS application data directory.

Example:

~/Library/Application Support/sticky-notes/
├── notes.json
└── images/
    ├── image-001.png
    └── image-002.jpg

Example notes.json:

{
  "version": 1,
  "notes": [
    {
      "id": "note-001",
      "content": {
        "type": "doc",
        "content": [
          {
            "type": "paragraph",
            "content": [
              {
                "type": "text",
                "text": "Hello World!"
              }
            ]
          }
        ]
      },
      "color": "yellow",
      "position": {
        "x": 200,
        "y": 150
      },
      "size": {
        "width": 320,
        "height": 400
      },
      "isOpen": true,
      "createdAt": "2026-01-01T12:00:00Z",
      "updatedAt": "2026-01-01T12:00:00Z"
    }
  ]
}

Use atomic file writes to avoid corrupted data.

⸻

7. Architecture

Keep the architecture simple.

sticky-notes/
├── src/
│   ├── components/
│   │   ├── StickyNote.tsx
│   │   ├── NoteEditor.tsx
│   │   ├── EditorToolbar.tsx
│   │   └── NoteMenu.tsx
│   │
│   ├── hooks/
│   │   └── useAutosave.ts
│   │
│   ├── services/
│   │   ├── notes.ts
│   │   └── windows.ts
│   │
│   ├── types/
│   │   └── note.ts
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── src-tauri/
│   ├── src/
│   │   └── lib.rs
│   ├── capabilities/
│   └── tauri.conf.json
│
├── package.json
└── project-spec.md

Responsibilities

React

* Render sticky notes.
* Manage rich-text editing.
* Handle formatting.
* Manage note interactions.

Tauri

* Create and manage native windows.
* Handle application lifecycle.
* Provide access to local storage.
* Persist window positions and dimensions.

Storage Service

* Load notes.
* Save notes.
* Create notes.
* Delete notes.
* Manage local images.

Keep Rust code minimal.

Prefer TypeScript implementations wherever practical.

⸻

8. Non-Functional Requirements

Performance

* Fast application startup.
* Low memory consumption.
* Smooth editing.
* No unnecessary background processes.

Reliability

* No data loss when closing notes.
* Autosave must handle rapid edits.
* File writes should be atomic.
* Application restarts must preserve note content and layout.

Privacy

* Fully offline.
* No analytics.
* No telemetry.
* No user accounts.
* No external services.

⸻

9. MVP Scope

Phase 1 — Core Application

* Initialize Tauri 2 + React + TypeScript.
* Configure Tailwind CSS.
* Implement sticky note window.
* Implement frameless and draggable windows.
* Support multiple independent notes.
* Implement note creation and deletion.
* Implement local JSON persistence.
* Implement autosave.
* Restore notes on startup.

Phase 2 — Rich Text

* Integrate Tiptap.
* Implement bold, italic, underline, and strikethrough.
* Implement bullet and numbered lists.
* Implement checklists.
* Implement links.
* Add minimal formatting toolbar.

Phase 3 — Polish

* Add note colors.
* Improve window controls.
* Persist window positions and dimensions.
* Add keyboard shortcuts.
* Improve macOS integration.

Phase 4 — Optional

* Support image paste.
* Support image drag and drop.
* Support image resizing.
* Add Always on Top.
* Add macOS menu bar integration.

⸻

10. Out of Scope

The following features are explicitly excluded from the initial version:

* Cloud synchronization
* User accounts
* Collaboration
* Mobile applications
* Windows and Linux support
* AI features
* Complex note organization
* Tags and folders
* Full-text search
* Database infrastructure

⸻

11. Definition of Done

The MVP is complete when:

1. The application launches on macOS.
2. Users can create multiple independent sticky notes.
3. Each note can be moved and resized.
4. Users can edit rich text, including bullet lists.
5. Notes are saved automatically.
6. Closing a note does not delete it.
7. Notes and their window positions survive application restarts.
8. Notes can be permanently deleted.
9. The application works completely offline.
10. No manual saving is required.

⸻

12. Development Guidelines

* Prefer simple solutions over abstractions.
* Use TypeScript with strict type checking.
* Use functional React components.
* Avoid unnecessary dependencies.
* Keep components small and focused.
* Avoid premature optimization.
* Do not introduce a database unless JSON persistence becomes insufficient.
* Do not introduce backend services.
* Keep the UI minimal.
* Prioritize working functionality over visual complexity.

Core principle:

Build the simplest possible native-feeling sticky notes application for macOS.
