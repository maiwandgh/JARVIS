"""Plain data types shared by every module. This file imports nothing from JARVIS."""

from dataclasses import dataclass, field
from typing import Literal


@dataclass(frozen=True, slots=True)
class ToolCall:
    """A model's request to run a tool. `arguments` is raw JSON, not yet validated."""

    id: str
    name: str
    arguments: str


@dataclass(frozen=True, slots=True)
class Message:
    role: Literal["system", "user", "assistant", "tool"]
    content: str
    tool_calls: tuple[ToolCall, ...] = field(default=())
    tool_call_id: str | None = None


# Events: what the assistant emits while it works on a reply. Every interface (terminal
# now; voice and 3D later) consumes this same stream and presents it in its own way.


@dataclass(frozen=True, slots=True)
class TextDelta:
    text: str


@dataclass(frozen=True, slots=True)
class ToolStarted:
    call: ToolCall


@dataclass(frozen=True, slots=True)
class ToolFinished:
    call: ToolCall
    result: str
    ok: bool


@dataclass(frozen=True, slots=True)
class TurnFinished:
    text: str


Event = TextDelta | ToolStarted | ToolFinished | TurnFinished
