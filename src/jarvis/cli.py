"""Terminal interface: the first of several planned ways to talk to the assistant."""

import argparse
import asyncio
import sys
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from jarvis import __version__, flip
from jarvis.assistant import Assistant
from jarvis.config import Config, ConfigError, load_config
from jarvis.memory import Memory
from jarvis.model import ModelError, OpenAICompatibleModel
from jarvis.tools import Tool, ToolRegistry, builtin_tools
from jarvis.types import TextDelta, ToolFinished, ToolStarted, TurnFinished
from jarvis.voice import (
    SPOKEN_STYLE,
    SystemSpeaker,
    VoiceError,
    WhisperListener,
    listen_once,
    speak_reply,
)


async def _ask(prompt: str) -> str:
    return (await asyncio.to_thread(input, prompt)).strip()


async def _approve(tool: Tool, arguments: dict[str, Any]) -> bool:
    answer = await _ask(f"\n  Allow {tool.name} with {arguments}? [y/N] ")
    return answer.lower() in {"y", "yes"}


@asynccontextmanager
async def _assistant(config: Config, style: str = "") -> AsyncIterator[Assistant]:
    memory = Memory(config.data_dir / "memory.db")
    model = OpenAICompatibleModel(config.model)
    tools = ToolRegistry(approve=_approve)
    for tool in builtin_tools(memory):
        tools.add(tool)
    try:
        yield Assistant(model, memory, tools, config.name, style)
    finally:
        await model.close()
        memory.close()


async def chat(config: Config) -> int:
    print(f"{config.name} {__version__}, using {config.model.name}. Type /quit to leave.")
    async with _assistant(config) as assistant:
        while True:
            try:
                text = await _ask("\nYou: ")
            except EOFError:
                return 0
            if text in {"/quit", "/exit"}:
                return 0
            if not text:
                continue
            print(f"{config.name}: ", end="", flush=True)
            try:
                async for event in assistant.respond(text):
                    match event:
                        case TextDelta(text=delta):
                            print(delta, end="", flush=True)
                        case ToolStarted(call=call):
                            print(f"\n  [{call.name}]", end="", flush=True)
                        case ToolFinished(ok=ok, result=result):
                            print(" ok" if ok else f" failed: {result}", flush=True)
                        case TurnFinished(text=""):
                            print("(no answer)")
                        case TurnFinished():
                            print()
            except ModelError as error:
                print(f"\n{error}", file=sys.stderr)


async def voice(config: Config) -> int:
    """Push-to-talk conversation."""
    print("Loading the speech model. The first time, this downloads it.")
    try:
        speaker = SystemSpeaker()
        listener = await asyncio.to_thread(WhisperListener, config.voice.transcription_model)
        async with _assistant(config, SPOKEN_STYLE) as assistant:
            while (text := await listen_once(listener, _ask)) is not None:
                if not text:
                    print("I did not catch anything.")
                    continue
                print(f"You: {text}\n{config.name}: ", end="", flush=True)
                try:
                    await speak_reply(
                        assistant.respond(text), speaker, lambda s: print(s, end="", flush=True)
                    )
                    print()
                except ModelError as error:
                    print(f"\n{error}", file=sys.stderr)
    except EOFError:
        return 0
    except VoiceError as error:
        print(error, file=sys.stderr)
        return 1
    return 0


async def doctor(config: Config) -> int:
    """Check that the configured model is ready, and say what to do if it is not."""
    model = OpenAICompatibleModel(config.model)
    try:
        names = await model.available_models()
    except ModelError as error:
        print(f"Model server: {error}")
        return 1
    finally:
        await model.close()
    print(f"Model server: ok ({config.model.base_url})")
    if config.model.name not in names:
        print(f"Model: {config.model.name} is not installed. Try: ollama pull {config.model.name}")
        return 1
    print(f"Model: ok ({config.model.name})")
    return 0


def main() -> None:
    if sys.argv[1:2] == ["flip"]:  # Has its own options, and needs no model or settings.
        try:
            sys.exit(flip.main(sys.argv[2:]))
        except KeyboardInterrupt:
            sys.exit(130)
    parser = argparse.ArgumentParser(
        prog="jarvis",
        description="A local-first assistant.",
        epilog="To find things to resell, see: jarvis flip --help",
    )
    parser.add_argument("command", nargs="?", choices=["chat", "voice", "doctor"], default="chat")
    parser.add_argument("--config", type=Path, help="path to a config file")
    parser.add_argument("--version", action="version", version=__version__)
    options = parser.parse_args()
    try:
        config = load_config(options.config)
    except ConfigError as error:
        sys.exit(f"Configuration problem: {error}")
    try:
        command = {"chat": chat, "voice": voice, "doctor": doctor}[options.command]
        sys.exit(asyncio.run(command(config)))
    except KeyboardInterrupt:
        sys.exit(130)
