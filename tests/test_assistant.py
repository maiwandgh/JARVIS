from jarvis.assistant import MAX_TOOL_ROUNDS, Assistant
from jarvis.memory import Memory
from jarvis.tools import ToolRegistry, builtin_tools
from jarvis.types import TextDelta, ToolCall, ToolFinished, TurnFinished


class ScriptedModel:
    """Plays back one prepared list of items per round and records what it was sent."""

    def __init__(self, *rounds):
        self.rounds = list(rounds)
        self.requests = []

    async def stream(self, messages, tools):
        self.requests.append((list(messages), list(tools)))
        for item in self.rounds.pop(0):
            yield item


def build(model, memory, **registry):
    tools = ToolRegistry(**registry)
    for tool in builtin_tools(memory):
        tools.add(tool)
    return Assistant(model, memory, tools)


async def collect(assistant, text):
    return [event async for event in assistant.respond(text)]


async def test_streams_text_and_saves_the_exchange():
    memory = Memory(":memory:")
    events = await collect(build(ScriptedModel([TextDelta("Hel"), TextDelta("lo")]), memory), "Hi")
    assert events == [TextDelta("Hel"), TextDelta("lo"), TurnFinished("Hello")]
    assert [m.content for m in memory.recent_messages()] == ["Hi", "Hello"]


async def test_tool_result_is_returned_to_the_model():
    memory = Memory(":memory:")
    call = ToolCall("1", "remember", '{"fact": "Likes green tea"}')
    model = ScriptedModel([call], [TextDelta("Noted.")])
    await collect(build(model, memory), "Remember I like green tea")
    assert memory.search("tea")[0].content == "Likes green tea"
    last = model.requests[1][0][-1]
    assert (last.role, last.tool_call_id) == ("tool", "1")


async def test_relevant_facts_reach_the_prompt():
    memory = Memory(":memory:")
    memory.remember("Favourite drink is green tea")
    model = ScriptedModel([TextDelta("Tea.")])
    await collect(build(model, memory), "What should I drink?")
    assert "green tea" in model.requests[0][0][0].content


async def test_risky_tool_is_blocked_without_an_approver():
    memory = Memory(":memory:")
    fact = memory.remember("Keep me")
    call = ToolCall("1", "forget", f'{{"fact_id": {fact.id}}}')
    events = await collect(build(ScriptedModel([call], [TextDelta("Ok.")]), memory), "Forget it")
    assert [e.ok for e in events if isinstance(e, ToolFinished)] == [False]
    assert memory.search("keep")


async def test_endless_tool_calls_are_cut_off():
    call = ToolCall("1", "get_time", "{}")
    model = ScriptedModel(*[[call]] * MAX_TOOL_ROUNDS, [TextDelta("Done.")])
    events = await collect(build(model, Memory(":memory:")), "Loop")
    assert events[-1] == TurnFinished("Done.")
    assert model.requests[-1][1] == []
