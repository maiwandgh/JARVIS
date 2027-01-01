"""Tools the model may ask for, and the permission gate every call passes through."""

import json
from collections.abc import Awaitable, Callable, Set
from dataclasses import dataclass
from datetime import datetime
from enum import Enum
from typing import Any

from jarvis.memory import Memory
from jarvis.types import ToolCall


class Risk(Enum):
    SAFE = "safe"  # Runs without asking: reads, or changes that are trivial to undo.
    CONFIRM = "confirm"  # Needs a yes from the person, every time.


@dataclass(frozen=True, slots=True)
class Tool:
    name: str
    description: str
    parameters: dict[str, Any]  # JSON Schema properties, all required.
    risk: Risk
    run: Callable[..., Awaitable[str]]
    skill_only: bool = False  # Offered only while a skill that lists it is running.


Approver = Callable[[Tool, dict[str, Any]], Awaitable[bool]]


async def deny_all(tool: Tool, arguments: dict[str, Any]) -> bool:
    """The default approver: an interface that cannot ask cannot approve."""
    return False


class ToolRegistry:
    def __init__(self, approve: Approver = deny_all):
        self._tools: dict[str, Tool] = {}
        self._approve = approve

    def add(self, tool: Tool) -> None:
        if tool.name in self._tools:
            raise ValueError(f"Tool already registered: {tool.name}")
        self._tools[tool.name] = tool

    def names(self) -> set[str]:
        return set(self._tools)

    def _available(self, allowed: Set[str] | None) -> dict[str, Tool]:
        """The tools in `allowed`, or with None, all that do not need a skill."""
        return {
            name: tool
            for name, tool in self._tools.items()
            if (not tool.skill_only if allowed is None else name in allowed)
        }

    def schemas(self, allowed: Set[str] | None = None) -> list[dict[str, Any]]:
        return [
            {
                "type": "function",
                "function": {
                    "name": tool.name,
                    "description": tool.description,
                    "parameters": {
                        "type": "object",
                        "properties": tool.parameters,
                        "required": list(tool.parameters),
                    },
                },
            }
            for tool in self._available(allowed).values()
        ]

    async def execute(self, call: ToolCall, allowed: Set[str] | None = None) -> tuple[bool, str]:
        """Run a call, returning (succeeded, text). Failures are text so the model can recover."""
        tool = self._available(allowed).get(call.name)
        if tool is None:
            return False, f"No such tool: {call.name}"
        try:
            arguments = json.loads(call.arguments or "{}")
        except json.JSONDecodeError as error:
            return False, f"Arguments were not valid JSON: {error}"
        if not isinstance(arguments, dict) or set(arguments) != set(tool.parameters):
            return False, f"{tool.name} takes exactly: {', '.join(tool.parameters) or 'nothing'}"
        if tool.risk is Risk.CONFIRM and not await self._approve(tool, arguments):
            return False, "The user did not approve this action. Do not retry it."
        try:
            return True, await tool.run(**arguments)
        except Exception as error:  # A broken tool must not take the assistant down.
            return False, f"{tool.name} failed: {error}"


def builtin_tools(memory: Memory) -> list[Tool]:
    async def get_time() -> str:
        return datetime.now().astimezone().strftime("%A %d %B %Y, %H:%M %Z")

    async def remember(fact: str) -> str:
        return f"Saved as fact {memory.remember(fact).id}."

    async def search_memory(query: str) -> str:
        facts = memory.search(query)
        return "\n".join(f"[{fact.id}] {fact.content}" for fact in facts) or "Nothing found."

    async def forget(fact_id: int) -> str:
        return "Forgotten." if memory.forget(int(fact_id)) else f"There is no fact {fact_id}."

    text = {"type": "string"}
    return [
        Tool("get_time", "Get the current local date and time.", {}, Risk.SAFE, get_time),
        Tool(
            "remember",
            "Save a lasting fact about the user. Use when they ask you to remember something.",
            {"fact": text},
            Risk.SAFE,
            remember,
        ),
        Tool(
            "search_memory",
            "Search saved facts by keyword. Returns each fact with its id.",
            {"query": text},
            Risk.SAFE,
            search_memory,
        ),
        Tool(
            "forget",
            "Permanently delete a saved fact by id. Find the id with search_memory first.",
            {"fact_id": {"type": "integer"}},
            Risk.CONFIRM,
            forget,
        ),
    ]
