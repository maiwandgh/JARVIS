"""Persistent memory in one local SQLite file: recent conversation plus saved facts."""

import re
import sqlite3
from dataclasses import dataclass
from pathlib import Path

from jarvis.types import Message

_SCHEMA = """
CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE VIRTUAL TABLE IF NOT EXISTS facts USING fts5(content, tokenize = 'porter');
CREATE TABLE IF NOT EXISTS skill_notes (
    id INTEGER PRIMARY KEY,
    skill TEXT NOT NULL,
    kind TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
"""

# Words too common to say anything about which fact is relevant.
_STOPWORDS = frozenset(
    "a an and are be can did do does for from has have how i in is it me my of on or "
    "that the this to was what when where which who why will with you your".split()
)


@dataclass(frozen=True, slots=True)
class Fact:
    id: int
    content: str


@dataclass(frozen=True, slots=True)
class SkillNote:
    date: str
    kind: str
    content: str


class Memory:
    def __init__(self, path: Path | str):
        """Open the store at `path`, creating it if needed. Use ":memory:" in tests."""
        if path != ":memory:":
            path = Path(path)
            path.parent.mkdir(parents=True, exist_ok=True)
            path.touch(mode=0o600)  # Personal data: readable by this user only.
        self._db = sqlite3.connect(path)
        self._db.executescript(_SCHEMA)

    def close(self) -> None:
        self._db.close()

    def add_turn(self, user: str, assistant: str) -> None:
        """Save a completed exchange. Both halves are written, or neither."""
        with self._db:
            self._db.executemany(
                "INSERT INTO messages (role, content) VALUES (?, ?)",
                [("user", user), ("assistant", assistant)],
            )

    def recent_messages(self, turns: int = 10) -> list[Message]:
        rows = self._db.execute(
            "SELECT role, content FROM messages ORDER BY id DESC LIMIT ?", (turns * 2,)
        ).fetchall()
        return [Message(role, content) for role, content in reversed(rows)]

    def remember(self, content: str) -> Fact:
        with self._db:
            cursor = self._db.execute("INSERT INTO facts (content) VALUES (?)", (content,))
        return Fact(cursor.lastrowid or 0, content)

    def search(self, query: str, limit: int = 5) -> list[Fact]:
        """Find facts sharing words with `query`, best match first. Keyword, not semantic."""
        words = set(re.findall(r"\w+", query.lower())) - _STOPWORDS
        if not words:
            return []
        match = " OR ".join(f'"{word}"' for word in sorted(words))
        rows = self._db.execute(
            "SELECT rowid, content FROM facts WHERE facts MATCH ? ORDER BY rank LIMIT ?",
            (match, limit),
        )
        return [Fact(*row) for row in rows]

    def forget(self, fact_id: int) -> bool:
        with self._db:
            return self._db.execute("DELETE FROM facts WHERE rowid = ?", (fact_id,)).rowcount > 0

    def add_skill_note(self, skill: str, kind: str, content: str) -> None:
        with self._db:
            self._db.execute(
                "INSERT INTO skill_notes (skill, kind, content) VALUES (?, ?, ?)",
                (skill, kind, content),
            )

    def skill_notes(self, skill: str, first: int = 10, latest: int = 30) -> list[SkillNote]:
        """A skill's notes, oldest first. In a long history the middle is left out: the first
        notes say what the job is about, and the latest say where it stands."""
        rows = self._db.execute(
            """
            SELECT date(created_at, 'localtime'), kind, content FROM skill_notes
            WHERE id IN (SELECT id FROM skill_notes WHERE skill = :skill ORDER BY id LIMIT :first)
               OR id IN (SELECT id FROM skill_notes WHERE skill = :skill
                         ORDER BY id DESC LIMIT :latest)
            ORDER BY id
            """,
            {"skill": skill, "first": first, "latest": latest},
        )
        return [SkillNote(*row) for row in rows]
