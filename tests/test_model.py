import json

import httpx
import pytest

from jarvis.config import ModelConfig
from jarvis.model import ModelError, OpenAICompatibleModel
from jarvis.types import Message, TextDelta, ToolCall


def model_with(handler):
    return OpenAICompatibleModel(ModelConfig(), transport=httpx.MockTransport(handler))


async def collect(model):
    return [item async for item in model.stream([Message("user", "Hi")], [])]


async def test_joins_text_and_fragmented_tool_calls():
    deltas = [
        {"content": "One moment."},
        {"tool_calls": [{"index": 0, "id": "a", "function": {"name": "remember"}}]},
        {"tool_calls": [{"index": 0, "function": {"arguments": '{"fact":'}}]},
        {"tool_calls": [{"index": 0, "function": {"arguments": '"x"}'}}]},
    ]
    body = "".join(f"data: {json.dumps({'choices': [{'delta': d}]})}\n\n" for d in deltas)

    def handler(request):
        assert request.url.path == "/v1/chat/completions"
        return httpx.Response(200, text=body + "data: [DONE]\n\n")

    assert await collect(model_with(handler)) == [
        TextDelta("One moment."),
        ToolCall("a", "remember", '{"fact":"x"}'),
    ]


async def test_unreachable_server_gives_a_helpful_error():
    def handler(request):
        raise httpx.ConnectError("refused")

    with pytest.raises(ModelError, match="Is Ollama running"):
        await collect(model_with(handler))


async def test_server_error_is_reported():
    with pytest.raises(ModelError, match="404"):
        await collect(model_with(lambda request: httpx.Response(404, text="no such model")))
