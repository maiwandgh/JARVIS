"""The language model boundary: one interface, one adapter."""

import json
from collections.abc import AsyncIterator, Sequence
from typing import Any, Protocol

import httpx

from jarvis.config import ModelConfig
from jarvis.types import Message, TextDelta, ToolCall


class ModelError(Exception):
    """The model server could not be reached or returned something unusable."""


class Model(Protocol):
    def stream(
        self, messages: Sequence[Message], tools: Sequence[dict[str, Any]]
    ) -> AsyncIterator[TextDelta | ToolCall]:
        """Yield text as it is generated, then any tool calls once they are complete."""
        ...


class OpenAICompatibleModel:
    """Talks to any server with an OpenAI-style /chat/completions endpoint."""

    def __init__(self, config: ModelConfig, transport: httpx.AsyncBaseTransport | None = None):
        self._config = config
        headers = {"Authorization": f"Bearer {config.api_key}"} if config.api_key else {}
        self._client = httpx.AsyncClient(
            base_url=config.base_url.rstrip("/") + "/",
            timeout=config.timeout_seconds,
            headers=headers,
            transport=transport,
        )

    async def close(self) -> None:
        await self._client.aclose()

    async def available_models(self) -> list[str]:
        try:
            response = await self._client.get("models")
            response.raise_for_status()
            return [item["id"] for item in response.json().get("data") or []]
        except (httpx.HTTPError, ValueError, KeyError) as error:
            raise ModelError(self._describe(error)) from error

    async def stream(
        self, messages: Sequence[Message], tools: Sequence[dict[str, Any]]
    ) -> AsyncIterator[TextDelta | ToolCall]:
        body: dict[str, Any] = {
            "model": self._config.name,
            "messages": [_to_wire(message) for message in messages],
            "stream": True,
        }
        if tools:
            body["tools"] = list(tools)

        # Tool calls arrive in fragments that must be joined by index.
        partial: dict[int, dict[str, str]] = {}
        try:
            async with self._client.stream("POST", "chat/completions", json=body) as response:
                if response.is_error:
                    detail = (await response.aread()).decode(errors="replace")[:300]
                    raise ModelError(f"Model server returned {response.status_code}: {detail}")
                async for line in response.aiter_lines():
                    if not line.startswith("data:"):
                        continue
                    data = line[5:].strip()
                    if data == "[DONE]":
                        break
                    chunk = json.loads(data)
                    if "error" in chunk:
                        raise ModelError(f"Model server error: {chunk['error']}")
                    if not chunk.get("choices"):
                        continue
                    delta = chunk["choices"][0].get("delta") or {}
                    if delta.get("content"):
                        yield TextDelta(delta["content"])
                    for fragment in delta.get("tool_calls") or []:
                        index = fragment.get("index", len(partial))
                        call = partial.setdefault(index, {"id": "", "name": "", "arguments": ""})
                        function = fragment.get("function") or {}
                        call["id"] = fragment.get("id") or call["id"]
                        call["name"] = function.get("name") or call["name"]
                        call["arguments"] += function.get("arguments") or ""
        except (httpx.HTTPError, json.JSONDecodeError) as error:
            raise ModelError(self._describe(error)) from error

        for index, call in sorted(partial.items()):
            yield ToolCall(call["id"] or f"call_{index}", call["name"], call["arguments"])

    def _describe(self, error: Exception) -> str:
        if isinstance(error, httpx.ConnectError):
            return f"Cannot reach a model server at {self._config.base_url}. Is Ollama running?"
        if isinstance(error, httpx.TimeoutException):
            return f"The model server did not answer within {self._config.timeout_seconds}s."
        return f"Unexpected response from the model server: {error}"


def _to_wire(message: Message) -> dict[str, Any]:
    wire: dict[str, Any] = {"role": message.role, "content": message.content}
    if message.tool_calls:
        wire["tool_calls"] = [
            {
                "id": call.id,
                "type": "function",
                "function": {"name": call.name, "arguments": call.arguments},
            }
            for call in message.tool_calls
        ]
    if message.tool_call_id:
        wire["tool_call_id"] = message.tool_call_id
    return wire
