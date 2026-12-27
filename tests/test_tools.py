import pytest

from jarvis.memory import Memory
from jarvis.tools import Risk, Tool, ToolRegistry, builtin_tools
from jarvis.types import ToolCall


async def boom() -> str:
    raise RuntimeError("kaput")


@pytest.mark.parametrize(
    ("call", "expected"),
    [
        (ToolCall("1", "missing", "{}"), "No such tool"),
        (ToolCall("1", "remember", "{oops"), "not valid JSON"),
        (ToolCall("1", "remember", '{"wrong": 1}'), "takes exactly"),
        (ToolCall("1", "boom", "{}"), "kaput"),
    ],
)
async def test_bad_calls_become_readable_errors(call, expected):
    registry = ToolRegistry()
    for tool in [*builtin_tools(Memory(":memory:")), Tool("boom", "", {}, Risk.SAFE, boom)]:
        registry.add(tool)
    ok, text = await registry.execute(call)
    assert not ok
    assert expected in text


async def test_approved_action_runs():
    async def yes(tool, arguments):
        return True

    memory = Memory(":memory:")
    fact = memory.remember("Old address")
    registry = ToolRegistry(approve=yes)
    for tool in builtin_tools(memory):
        registry.add(tool)
    ok, _ = await registry.execute(ToolCall("1", "forget", f'{{"fact_id": {fact.id}}}'))
    assert ok
    assert memory.search("address") == []
