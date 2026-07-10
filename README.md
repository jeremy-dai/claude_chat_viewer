# Claude Chat Viewer

Local web app for browsing a Claude.ai data export: conversations, projects, memory, and design chats.

**This repo does not include chat data.** Your export stays on your machine.

## Required data

Place your Claude export files in the **repo root** (same level as `scripts/` and `web/`):

```text
claude_chat/
├── conversations.json      # required
├── memories.json           # required (use [] if you have none)
├── projects/               # optional — one .json per project
│   └── <uuid>.json
├── design_chats/           # optional — one .json per design chat
│   └── <uuid>.json
├── scripts/
└── web/
```

### Where to get the files

1. Open [Claude.ai](https://claude.ai) → **Settings** → **Privacy** (or Account).
2. Request / download your **data export**.
3. Unzip the archive and copy these into this repo:

| Export file / folder | Destination | Required? |
| -------------------- | ----------- | --------- |
| `conversations.json` | repo root | **Yes** |
| `memories.json` | repo root | **Yes** — if missing, create `memories.json` with `[]` |
| `projects/*.json` | `projects/` | No |
| `design_chats/*.json` | `design_chats/` | No |

The build script reads those paths exactly. Built indexes go to `web/public/data/` (gitignored).

## Setup

```bash
# 1. Put your export files in place (see above)

# 2. Build searchable JSON indexes
cd web
npm install
npm run build:data

# 3. Run the viewer
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

### Production build

```bash
cd web
npm run build:data
npm run build
npm run preview
```

## Privacy

Do not commit `conversations.json`, `memories.json`, `projects/*.json`, `design_chats/*.json`, or `web/public/data/`. They are listed in `.gitignore` on purpose.
