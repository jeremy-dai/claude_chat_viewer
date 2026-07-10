#!/usr/bin/env python3
"""Build normalized JSON indexes for the Claude chat visualizer."""

from __future__ import annotations

import json
import re
from datetime import UTC, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "web" / "public" / "data"


def extract_message_text(msg: dict) -> str:
    if msg.get("text"):
        return msg["text"]

    parts: list[str] = []
    content = msg.get("content")
    if isinstance(content, list):
        for block in content:
            if not isinstance(block, dict):
                continue
            if block.get("type") == "text" and block.get("text"):
                parts.append(block["text"])
            elif block.get("text"):
                parts.append(block["text"])
    return "\n".join(parts).strip()


def normalize_message(msg: dict) -> dict:
    return {
        "uuid": msg.get("uuid"),
        "sender": msg.get("sender"),
        "text": extract_message_text(msg),
        "created_at": msg.get("created_at"),
        "parent_message_uuid": msg.get("parent_message_uuid"),
        "has_attachments": bool(msg.get("attachments")),
        "has_files": bool(msg.get("files")),
    }


def parse_memory_sections(text: str) -> list[dict[str, str]]:
    if not text:
        return []

    sections: list[dict[str, str]] = []
    current_title = "Overview"
    current_lines: list[str] = []

    for line in text.splitlines():
        match = re.match(r"^\*\*(.+?)\*\*\s*$", line.strip())
        if match:
            if current_lines:
                sections.append(
                    {
                        "title": current_title,
                        "content": "\n".join(current_lines).strip(),
                    }
                )
            current_title = match.group(1)
            current_lines = []
        else:
            current_lines.append(line)

    if current_lines:
        sections.append(
            {"title": current_title, "content": "\n".join(current_lines).strip()}
        )

    return sections


def write_json(path: Path, data: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))


def build_conversations() -> tuple[list[dict], int]:
    with (ROOT / "conversations.json").open(encoding="utf-8") as f:
        raw = json.load(f)

    conv_dir = OUT / "conversations"
    summaries: list[dict] = []
    total_messages = 0

    for conv in raw:
        messages = [
            normalize_message(msg)
            for msg in (conv.get("chat_messages") or [])
        ]
        non_empty = [m for m in messages if m["text"]]
        total_messages += len(messages)

        detail = {
            "uuid": conv.get("uuid"),
            "name": conv.get("name") or "Untitled",
            "summary": conv.get("summary") or "",
            "created_at": conv.get("created_at"),
            "updated_at": conv.get("updated_at"),
            "messages": messages,
        }
        write_json(conv_dir / f"{conv['uuid']}.json", detail)

        preview = ""
        for msg in messages:
            if msg["text"]:
                preview = msg["text"][:240]
                break

        if not non_empty:
            continue

        summaries.append(
            {
                "uuid": conv.get("uuid"),
                "name": conv.get("name") or "Untitled",
                "summary": conv.get("summary") or "",
                "created_at": conv.get("created_at"),
                "updated_at": conv.get("updated_at"),
                "message_count": len(messages),
                "non_empty_message_count": len(non_empty),
                "preview": preview,
            }
        )

    summaries.sort(
        key=lambda item: item.get("updated_at") or item.get("created_at") or "",
        reverse=True,
    )
    write_json(OUT / "conversations.json", summaries)
    return summaries, total_messages


def build_projects() -> list[dict]:
    project_dir = ROOT / "projects"
    summaries: list[dict] = []

    for path in sorted(project_dir.glob("*.json")):
        with path.open(encoding="utf-8") as f:
            project = json.load(f)

        uuid = project.get("uuid")
        docs = project.get("docs") or []
        detail = {
            "uuid": uuid,
            "name": project.get("name") or "Untitled",
            "description": project.get("description") or "",
            "is_private": project.get("is_private", False),
            "is_starter_project": project.get("is_starter_project", False),
            "prompt_template": project.get("prompt_template") or "",
            "created_at": project.get("created_at"),
            "updated_at": project.get("updated_at"),
            "creator": project.get("creator"),
            "docs": [
                {
                    "uuid": doc.get("uuid"),
                    "filename": doc.get("filename"),
                    "content": doc.get("content") or "",
                    "created_at": doc.get("created_at"),
                }
                for doc in docs
            ],
        }
        write_json(OUT / "projects" / f"{uuid}.json", detail)

        summaries.append(
            {
                "uuid": uuid,
                "name": detail["name"],
                "description": detail["description"],
                "created_at": detail["created_at"],
                "updated_at": detail["updated_at"],
                "doc_count": len(docs),
                "is_private": detail["is_private"],
            }
        )

    summaries.sort(
        key=lambda item: item.get("updated_at") or item.get("created_at") or "",
        reverse=True,
    )
    write_json(OUT / "projects.json", summaries)
    return summaries


def build_memory(project_summaries: list[dict]) -> dict:
    with (ROOT / "memories.json").open(encoding="utf-8") as f:
        raw = json.load(f)

    record = raw[0] if raw else {}
    project_names = {p["uuid"]: p["name"] for p in project_summaries}

    global_sections = parse_memory_sections(record.get("conversations_memory") or "")
    project_memories = []

    for uuid, content in (record.get("project_memories") or {}).items():
        project_memories.append(
            {
                "project_uuid": uuid,
                "project_name": project_names.get(uuid, "Unknown project"),
                "sections": parse_memory_sections(content),
                "raw_length": len(content or ""),
            }
        )

    project_memories.sort(key=lambda item: item["project_name"].lower())

    memory = {
        "account_uuid": record.get("account_uuid"),
        "global_sections": global_sections,
        "project_memories": project_memories,
    }
    write_json(OUT / "memory.json", memory)
    return memory


def extract_design_message_text(msg: dict) -> str:
    content = msg.get("content")
    if isinstance(content, dict):
        nested = content.get("content")
        if isinstance(nested, str) and nested.strip():
            return nested.strip()
        if content.get("text"):
            return content["text"]
        if content.get("message"):
            return content["message"]
    if isinstance(content, str):
        return content
    return ""


def build_design_chats() -> list[dict]:
    design_dir = ROOT / "design_chats"
    summaries: list[dict] = []

    for path in sorted(design_dir.glob("*.json")):
        with path.open(encoding="utf-8") as f:
            chat = json.load(f)

        uuid = chat.get("uuid")
        messages = [
            {
                "uuid": msg.get("uuid"),
                "role": msg.get("role"),
                "text": extract_design_message_text(msg),
                "created_at": msg.get("created_at"),
            }
            for msg in (chat.get("messages") or [])
        ]

        detail = {
            "uuid": uuid,
            "title": chat.get("title") or "Design chat",
            "project": chat.get("project"),
            "created_at": chat.get("created_at"),
            "updated_at": chat.get("updated_at"),
            "messages": messages,
        }
        write_json(OUT / "design_chats" / f"{uuid}.json", detail)

        summaries.append(
            {
                "uuid": uuid,
                "title": detail["title"],
                "project": chat.get("project"),
                "created_at": chat.get("created_at"),
                "updated_at": chat.get("updated_at"),
                "message_count": len(messages),
            }
        )

    write_json(OUT / "design_chats.json", summaries)
    return summaries


def build_search_index(
    conversations: list[dict],
    projects: list[dict],
    memory: dict,
    design_chats: list[dict],
) -> None:
    entries: list[dict] = []

    for conv in conversations:
        haystack = " ".join(
            filter(None, [conv.get("name"), conv.get("summary"), conv.get("preview")])
        ).lower()
        entries.append(
            {
                "id": conv["uuid"],
                "type": "conversation",
                "title": conv.get("name") or "Untitled",
                "subtitle": conv.get("preview") or "",
                "date": conv.get("updated_at") or conv.get("created_at"),
                "haystack": haystack,
            }
        )

    for project in projects:
        haystack = " ".join(
            filter(None, [project.get("name"), project.get("description")])
        ).lower()
        entries.append(
            {
                "id": project["uuid"],
                "type": "project",
                "title": project.get("name") or "Untitled",
                "subtitle": project.get("description") or "",
                "date": project.get("updated_at") or project.get("created_at"),
                "haystack": haystack,
            }
        )

    for section in memory.get("global_sections") or []:
        haystack = f"{section.get('title', '')} {section.get('content', '')}".lower()
        entries.append(
            {
                "id": f"global:{section.get('title')}",
                "type": "memory",
                "title": section.get("title") or "Memory",
                "subtitle": (section.get("content") or "")[:180],
                "date": None,
                "haystack": haystack,
            }
        )

    for item in memory.get("project_memories") or []:
        for section in item.get("sections") or []:
            haystack = (
                f"{item.get('project_name')} {section.get('title')} {section.get('content')}"
            ).lower()
            entries.append(
                {
                    "id": f"{item['project_uuid']}:{section.get('title')}",
                    "type": "project_memory",
                    "title": f"{item.get('project_name')} · {section.get('title')}",
                    "subtitle": (section.get("content") or "")[:180],
                    "date": None,
                    "haystack": haystack,
                    "project_uuid": item.get("project_uuid"),
                }
            )

    for chat in design_chats:
        project_name = (chat.get("project") or {}).get("name") or ""
        haystack = f"{chat.get('title')} {project_name}".lower()
        entries.append(
            {
                "id": chat["uuid"],
                "type": "design_chat",
                "title": chat.get("title") or "Design chat",
                "subtitle": project_name,
                "date": chat.get("updated_at") or chat.get("created_at"),
                "haystack": haystack,
            }
        )

    write_json(OUT / "search.json", entries)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)

    conversations, total_messages = build_conversations()
    projects = build_projects()
    memory = build_memory(projects)
    design_chats = build_design_chats()
    build_search_index(conversations, projects, memory, design_chats)

    meta = {
        "generated_at": datetime.now(UTC).isoformat().replace("+00:00", "Z"),
        "conversation_count": len(conversations),
        "message_count": total_messages,
        "project_count": len(projects),
        "project_memory_count": len(memory.get("project_memories") or []),
        "design_chat_count": len(design_chats),
        "global_memory_sections": len(memory.get("global_sections") or []),
    }
    write_json(OUT / "meta.json", meta)

    print(json.dumps(meta, indent=2))


if __name__ == "__main__":
    main()
