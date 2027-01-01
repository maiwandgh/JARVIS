import json

import pytest
from test_assistant import ScriptedModel, collect

from jarvis.assistant import Assistant
from jarvis.memory import Memory
from jarvis.skills import SkillBook, SkillError, parse_skill
from jarvis.tools import ToolRegistry, builtin_tools
from jarvis.types import TextDelta, ToolCall, ToolFinished, TurnFinished


async def yes(tool, arguments):
    return True


def build(folder, *rounds, memory=None, **registry):
    memory = memory or Memory(":memory:")
    tools = ToolRegistry(**registry)
    for tool in builtin_tools(memory):
        tools.add(tool)
    model = ScriptedModel(*rounds)
    skills = SkillBook(memory, tools, folder)
    return Assistant(model, memory, tools, skills=skills), model, skills


def offered(request):
    return {schema["function"]["name"] for schema in request[1]}


def note(kind, text):
    return ToolCall("1", "save_note", json.dumps({"kind": kind, "text": text}))


async def test_builtin_skill_starts_by_name_and_stops(tmp_path):
    assistant, model, skills = build(tmp_path, [TextDelta("What are you good at?")])
    assert skills.problems == []
    await collect(assistant, "Run the Money Coach.")
    assert "blunt, practical coach" in model.requests[0][0][0].content
    assert offered(model.requests[0]) == {"save_note"}
    assert (await collect(assistant, "stop"))[-1] == TurnFinished("Stopped Money Coach.")
    assert skills.active is None


async def test_ordinary_sentences_do_not_start_a_skill(tmp_path):
    assistant, model, skills = build(tmp_path, [TextDelta("Ok.")], [TextDelta("Ok.")])
    await collect(assistant, "run the numbers for me")
    await collect(assistant, "stop")
    assert skills.active is None
    assert "save_note" not in offered(model.requests[0])


async def test_open_task_is_in_the_prompt_after_a_restart(tmp_path):
    path = tmp_path / "memory.db"
    rounds = [note("task", "Message 10 cafes")], [TextDelta("Go.")]
    assistant, _, _ = build(tmp_path, *rounds, memory=Memory(path))
    await collect(assistant, "run money coach")

    assistant, model, _ = build(tmp_path, [TextDelta("Well?")], memory=Memory(path))
    await collect(assistant, "run money coach")
    assert "task: Message 10 cafes" in model.requests[0][0][0].content


async def test_running_skill_cannot_use_tools_it_does_not_list(tmp_path):
    call = ToolCall("1", "remember", '{"fact": "x"}')
    assistant, _, _ = build(tmp_path, [call], [TextDelta("Ok.")])
    events = await collect(assistant, "run money coach")
    assert [e.ok for e in events if isinstance(e, ToolFinished)] == [False]


def save_call(**changes):
    skill = {
        "name": "Packing List",
        "description": 'Makes a "short" list',
        "tools": ["get_time"],
        "instructions": "Ask where to.\n+++\nThen list.",
    }
    return ToolCall("1", "save_skill", json.dumps(skill | changes))


async def test_saved_skill_runs_now_and_after_a_restart(tmp_path):
    folder = tmp_path / "skills"
    rounds = [save_call()], [TextDelta("Saved.")], [TextDelta("Where to?")]
    assistant, _, skills = build(folder, *rounds, approve=yes)
    await collect(assistant, "Save that as a skill")
    await collect(assistant, "run packing list")
    saved = skills.active
    assert saved.instructions == "Ask where to.\n+++\nThen list."

    _, _, skills = build(folder)
    skills.command("run packing list")
    assert skills.active == saved


@pytest.mark.parametrize(
    ("call", "approve"),
    [
        (save_call(), {}),  # Nobody to ask.
        (save_call(tools=["launch_rockets"]), {"approve": yes}),
        (save_call(name="money coach"), {"approve": yes}),
        (save_call(name="../.."), {"approve": yes}),
    ],
)
async def test_refused_skills_write_nothing(tmp_path, call, approve):
    assistant, _, _ = build(tmp_path, [call], [TextDelta("No.")], **approve)
    events = await collect(assistant, "Save that as a skill")
    assert [e.ok for e in events if isinstance(e, ToolFinished)] == [False]
    assert list(tmp_path.iterdir()) == []


@pytest.mark.parametrize("source", ["hello", "+++\nname = \n+++\nx", '+++\nname = "A"\n+++\nx'])
def test_bad_files_are_explained(source):
    with pytest.raises(SkillError):
        parse_skill(source, set())


def test_a_bad_file_does_not_hide_the_good_ones(tmp_path):
    (tmp_path / "broken.md").write_text("nope")
    _, _, skills = build(tmp_path)
    assert "broken.md" in skills.problems[0]
    assert skills.names() == ["Money Coach"]


def test_long_history_keeps_the_start_and_the_end():
    memory = Memory(":memory:")
    for number in range(50):
        memory.add_skill_note("a", "task", str(number))
    memory.add_skill_note("b", "task", "other")
    kept = [n.content for n in memory.skill_notes("a", first=1, latest=2)]
    assert kept == ["0", "48", "49"]


async def test_saving_a_note_moves_the_skill_to_its_next_step(tmp_path):
    rounds = [note("Profile", "Edits videos")], [TextDelta("Ideas.")], [TextDelta("Pick.")]
    assistant, model, _ = build(tmp_path, *rounds)
    await collect(assistant, "run money coach")
    await collect(assistant, "idk")
    first, after_save, later = (request[0] for request in model.requests)
    assert "Ask what they are good at" in first[0].content
    assert "offer three they could sell" not in first[0].content
    assert "offer three they could sell" in after_save[-1].content
    assert "offer three they could sell" in later[0].content


async def test_unknown_and_repeated_notes_are_not_saved(tmp_path):
    memory = Memory(":memory:")
    calls = [note("task", "Ask 5"), note("task", "Ask 5"), note("mood", "Good")]
    assistant, _, _ = build(tmp_path, calls, [TextDelta("Ok.")], memory=memory)
    await collect(assistant, "run money coach")
    assert [n.kind for n in memory.skill_notes("money-coach")] == ["task"]


async def test_the_task_is_saved_even_if_the_model_forgets(tmp_path):
    memory = Memory(":memory:")
    rounds = (
        [TextDelta("Ok."), note("idea", "Reels")],
        [TextDelta("Ask\n5 cafes.")],
        [TextDelta("Well?")],
    )
    assistant, _, _ = build(tmp_path, *rounds, memory=memory)
    await collect(assistant, "run money coach")
    await collect(assistant, "ok")
    saved = [(n.kind, n.content) for n in memory.skill_notes("money-coach")]
    assert saved == [("idea", "Reels"), ("task", "Ask 5 cafes.")]
