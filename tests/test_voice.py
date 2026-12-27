import asyncio

import pytest

from jarvis.types import TextDelta, ToolCall, ToolFinished, ToolStarted, TurnFinished
from jarvis.voice import listen_once, speak_reply, take_sentences


class FakeSpeaker:
    def __init__(self):
        self.said = []
        self.spoke = asyncio.Event()

    async def say(self, text):
        self.said.append(text)
        self.spoke.set()


class FakeListener:
    def __init__(self):
        self.log = []

    def start(self):
        self.log.append("start")

    async def stop(self):
        self.log.append("stop")
        return "hello there"


def test_sentences_split_only_when_finished():
    assert take_sentences("It is 3.5 degrees. Wear a") == (["It is 3.5 degrees."], "Wear a")
    assert take_sentences("Not yet.") == ([], "Not yet.")


async def test_first_sentence_is_spoken_before_the_reply_ends():
    speaker = FakeSpeaker()

    async def events():
        yield TextDelta("First one. Sec")
        await asyncio.wait_for(speaker.spoke.wait(), timeout=1)
        yield TextDelta("ond one")
        yield TurnFinished("First one. Second one")

    shown = []
    await speak_reply(events(), speaker, shown.append)
    assert speaker.said == ["First one.", "Second one"]
    assert "".join(shown) == "First one. Second one"


async def test_words_before_a_tool_are_spoken_separately():
    speaker = FakeSpeaker()
    call = ToolCall("1", "get_time", "{}")

    async def events():
        yield TextDelta("Let me check")
        yield ToolStarted(call)
        yield ToolFinished(call, "noon", True)
        yield TextDelta("It is noon.")

    await speak_reply(events(), speaker, lambda text: None)
    assert speaker.said == ["Let me check", "It is noon."]


async def test_speaking_stops_if_the_model_fails():
    async def events():
        yield TextDelta("Well")
        raise RuntimeError("model went away")

    with pytest.raises(RuntimeError):
        await speak_reply(events(), FakeSpeaker(), lambda text: None)


async def test_listening_and_leaving():
    async def enter(prompt):
        return ""

    async def leave(prompt):
        return "/quit"

    listener = FakeListener()
    assert await listen_once(listener, enter) == "hello there"
    assert await listen_once(listener, leave) is None
    assert listener.log == ["start", "stop"]
