"""Skills: jobs written down as small files, which the person starts by name.

A skill file is Markdown with a TOML header between two `+++` lines. The header lists the
only tools the skill may use. Only the person can start one; the model cannot.

A skill that runs over days can be split into steps with the headings `## Start` and
`## After <kind>`, where kind is the kind of the last note it saved. The model is shown one
step at a time, because small models lose their place when they have to work it out.
`## After idea (saves task)` also saves the end of the reply as a task, if the model did not.
"""

import json
import re
import tomllib
from dataclasses import dataclass
from datetime import date
from pathlib import Path

from jarvis.memory import Memory
from jarvis.tools import Risk, Tool, ToolRegistry

_STEP_HEADING = re.compile(
    r"^## (?:Start|After (\w+))(?: \(saves (\w+)\))?[ \t]*$", re.MULTILINE | re.IGNORECASE
)

BUILTIN_FOLDER = Path(__file__).parent / "builtin_skills"


class SkillError(Exception):
    pass


@dataclass(frozen=True, slots=True)
class Step:
    instructions: str
    saves: str | None  # The kind of note that the reply in this step becomes.


@dataclass(frozen=True, slots=True)
class Skill:
    name: str
    description: str
    tools: frozenset[str]
    instructions: str

    @property
    def key(self) -> str:
        return _key(self.name)

    def steps(self) -> tuple[str, dict[str, Step]]:
        """The instructions that always apply, and the steps by last note kind ("" at first)."""
        always, *rest = _STEP_HEADING.split(self.instructions)
        steps = {
            (after or "").lower(): Step(text.strip(), saves.lower() if saves else None)
            for after, saves, text in zip(rest[::3], rest[1::3], rest[2::3], strict=True)
        }
        return always.strip(), steps


def _key(text: str) -> str:
    """ "Run Money Coach!" becomes "run-money-coach". Also safe to use as a file name."""
    return "-".join(re.findall(r"\w+", text.lower()))


def parse_skill(source: str, known_tools: set[str]) -> Skill:
    parts = re.split(r"^\+\+\+[ \t]*$", source, maxsplit=2, flags=re.MULTILINE)
    if len(parts) != 3 or parts[0].strip():
        raise SkillError("it must start with a header between two +++ lines")
    try:
        header = tomllib.loads(parts[1])
    except tomllib.TOMLDecodeError as error:
        raise SkillError(f"the header is not valid TOML: {error}") from error

    if set(header) != {"name", "description", "tools"}:
        raise SkillError("the header needs exactly: name, description, tools")
    name, description, tools = header["name"], header["description"], header["tools"]
    if not isinstance(name, str) or not 0 < len(_key(name)) <= 60:
        raise SkillError("name must be a short piece of text")
    if not isinstance(description, str):
        raise SkillError("description must be text")
    if not isinstance(tools, list) or not all(isinstance(tool, str) for tool in tools):
        raise SkillError("tools must be a list of tool names")
    if unknown := sorted(set(tools) - known_tools):
        known = ", ".join(sorted(known_tools))
        raise SkillError(f"unknown tools: {', '.join(unknown)}. Available: {known}")
    if not parts[2].strip():
        raise SkillError("there are no instructions below the header")
    return Skill(name, description, frozenset(tools), parts[2].strip())


class SkillBook:
    """The available skills, and which one is running."""

    def __init__(self, memory: Memory, tools: ToolRegistry, folder: Path):
        """Load the built-in skills and those in `folder`, which win if names clash.

        Call this after every other tool is registered. Files that cannot be used are
        skipped and described in `problems`.
        """
        self._memory = memory
        self._folder = folder
        self._registry = tools
        for tool in self._tools():
            tools.add(tool)
        self.active: Skill | None = None
        self.problems: list[str] = []
        self._skills: dict[str, Skill] = {}
        for path in [*sorted(BUILTIN_FOLDER.glob("*.md")), *sorted(folder.glob("*.md"))]:
            try:
                skill = parse_skill(path.read_text(encoding="utf-8"), tools.names())
                self._skills[skill.key] = skill
            except (OSError, UnicodeDecodeError, SkillError) as error:
                self.problems.append(f"Skipped skill {path}: {error}")

    def names(self) -> list[str]:
        return [skill.name for skill in self._skills.values()]

    def command(self, text: str) -> str | None:
        """Handle "run <skill>", "stop" and "list skills".

        Returns a reply if that settles it, or None if the model should answer. Starting a
        skill returns None, because the skill itself has the first word.
        """
        words = _key(text)
        if words in {"skills", "list-skills", "show-skills"}:
            return "\n".join(f"{s.name}: {s.description}" for s in self._skills.values())
        if self.active and words in {"stop", "stop-skill", f"stop-{self.active.key}"}:
            stopped, self.active = self.active, None
            return f"Stopped {stopped.name}."
        if match := re.fullmatch(r"(?:run|start|open)-(?:the-)?(.+?)(?:-skill)?", words):
            self.active = self._skills.get(match[1], self.active)
        return None

    def prompt(self) -> str:
        """What the model needs to know about skills this turn."""
        if not self.active:
            listed = "\n".join(f"- {s.name}: {s.description}" for s in self._skills.values())
            return f'Skills the user can start by saying "run" and the name:\n{listed}'
        notes = self._memory.skill_notes(self.active.key)
        history = "\n".join(f"- {note.date} {note.kind}: {note.content}" for note in notes)
        always, _ = self.active.steps()
        step = self._step(self.active)
        return (
            f"You are running the skill {self.active.name} until the user says stop. "
            f"Today is {date.today():%A} {date.today()}.\n\n"
            f"{always}\n\n"
            f"Notes saved by this skill so far, oldest first:\n{history or '(none yet)'}"
            + (f"\n\nYour current step:\n{step.instructions}" if step else "")
        )

    def finish_turn(self, reply: str) -> None:
        """Save the reply, as written after any tool calls, if the current step says so."""
        if self.active and (step := self._step(self.active)) and step.saves:
            self._memory.add_skill_note(self.active.key, step.saves, " ".join(reply.split()))

    def _step(self, skill: Skill) -> Step | None:
        _, steps = skill.steps()
        last = ""
        for note in self._memory.skill_notes(skill.key):
            if note.kind in steps:
                last = note.kind
        return steps.get(last)

    def _tools(self) -> list[Tool]:
        async def save_note(kind: str, text: str) -> str:
            if not self.active:
                raise SkillError("no skill is running")
            kind, text = str(kind).strip().lower(), str(text).strip()
            kinds = self.active.steps()[1].keys() - {""}
            if kinds and kind not in kinds:
                raise SkillError(f"kind must be one of: {', '.join(sorted(kinds))}")
            notes = self._memory.skill_notes(self.active.key)
            if notes and (notes[-1].kind, notes[-1].content) == (kind, text):
                return "Already saved. Do not save it again."
            self._memory.add_skill_note(self.active.key, kind, text)
            step = self._step(self.active)
            return f"Saved. Your step is now:\n{step.instructions}" if step else "Saved."

        async def save_skill(name: str, description: str, tools: list, instructions: str) -> str:
            header = {"name": name, "description": description, "tools": tools}
            # JSON strings and lists are also valid TOML, except for a raw delete character.
            lines = [
                f"{key} = {json.dumps(value, ensure_ascii=False)}".replace("\x7f", "")
                for key, value in header.items()
            ]
            source = "\n".join(["+++", *lines, "+++", str(instructions).strip(), ""])
            skill = parse_skill(source, self._registry.names())
            path = self._folder / f"{skill.key}.md"
            if skill.key in self._skills or path.exists():
                raise SkillError(f"there is already a skill called {skill.name}")
            self._folder.mkdir(parents=True, exist_ok=True)
            path.write_text(source, encoding="utf-8")
            self._skills[skill.key] = skill
            return f'Saved to {path}. The user starts it by saying "run {skill.name}".'

        text = {"type": "string"}
        return [
            Tool(
                "save_note",
                "Save progress for the running skill, so that it is there next time. "
                "`kind` is one word, such as task or result.",
                {"kind": text, "text": text},
                Risk.SAFE,
                save_note,
                skill_only=True,
            ),
            Tool(
                "save_skill",
                "Save a job as a skill the user can run again by name. Use only when they ask. "
                "`instructions` are the full steps, for a reader who has not seen this "
                "conversation. `tools` lists the names of the only tools it may use. Include "
                "save_note if it should remember things between runs.",
                {
                    "name": text,
                    "description": text,
                    "tools": {"type": "array", "items": text},
                    "instructions": text,
                },
                Risk.CONFIRM,  # It changes how the assistant behaves later.
                save_skill,
            ),
        ]
