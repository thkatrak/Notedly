# Notedly

Notedly is a responsive note-taking web app built with React and Vite. It provides a clean workspace for creating notes, organizing work with tags, tracking checklist items, pinning important notes, and managing archived or expired notes.

## Features

- Create, edit, duplicate, archive, pin, and delete notes
- Write note text and add multiple checklist items
- Track checklist completion with a progress bar
- Add comma-separated tags and filter notes by tag
- Search titles, text, tags, and checklist items
- Switch between grid and list layouts
- Set expiration dates for time-sensitive notes
- Use six note colors: yellow, pink, mint, blue, purple, and white
- Export all notes to a JSON file
- Import notes from a JSON file
- Store notes locally in the browser with `localStorage`
- Use a responsive navigation drawer on smaller screens

## Tech Stack

- React 19
- Vite 8
- Tailwind CSS
- JavaScript and JSX
- CSS
- Browser `localStorage` and `FileReader` APIs

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm

### Installation

```bash
npm install
```

### Run locally

```bash
npm run dev
```

Open the local address printed by Vite, usually `http://localhost:5173`.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the project |

## Usage

1. Select **New note** to open the note editor.
2. Enter a title and note text.
3. Optionally add checklist items, tags, an expiration date, and a note color.
4. Select **Save** to store the note.
5. Select an existing note to edit it.

Use the sidebar to browse all notes, pinned notes, archived notes, expired notes, or notes grouped by tag. Use the search field to filter notes across their content.

The pin, duplicate, archive, and delete controls are available while editing a note. Pinned notes appear first in the note list.

## Import and Export

Select **Export** in the sidebar to download all saved notes as `notedly-notes.json`.

Select **Import** to choose a JSON file exported by Notedly or another compatible notes array. Imported notes are added to the existing notes instead of replacing them.

### Notes data format

```json
[
  {
    "id": "unique-note-id",
    "title": "Example note",
    "body": "Note content",
    "checklist": [
      {
        "id": "unique-item-id",
        "text": "Checklist item",
        "checked": false
      }
    ],
    "tags": ["Work", "Ideas"],
    "color": "yellow",
    "pinned": false,
    "archived": false,
    "expiresAt": "",
    "updatedAt": 1760000000000
  }
]
```

## Local Data

Notes are saved under the `notedly-notes-v1` key in browser `localStorage`. Clearing browser site data removes the saved notes. Use export before clearing or changing browsers.

## Project Structure

```text
09-FormHandeling/
├── public/
├── src/
│   ├── assets/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

**Developer: thkatrak**
