"""Terminal interface: the first of several planned ways to talk to the assistant."""

import argparse
import asyncio
import sys
from pathlib import Path
from typing import Any

from jarvis import __version__
from jarvis.assistant import Assistant
from jarvis.config import Config, ConfigError, load_config
from jarvis.memory import Memory
from jarvis.model import ModelError, OpenAICompatibleModel
from jarvis.tools import Tool, ToolRegistry, builtin_tools
from jarvis.types import TextDelta, ToolFinished, ToolStarted, TurnFinished


async def _ask(prompt: str) -> str:
    return (await asyncio.to_thread(input, prompt)).strip()


async def _approve(tool: Tool, arguments: dict[str, Any]) -> bool:
    answer = await _ask(f"\n  Allow {tool.name} with {arguments}? [y/N] ")
    return answer.lower() in {"y", "yes"}


async def chat(config: Config) -> int:
    memory = Memory(config.data_dir / "memory.db")
    model = OpenAICompatibleModel(config.model)
    tools = ToolRegistry(approve=_approve)
    for tool in builtin_tools(memory):
        tools.add(tool)
    assistant = Assistant(model, memory, tools, config.name)

    print(f"{config.name} {__version__}, using {config.model.name}. Type /quit to leave.")
    try:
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
    finally:
        await model.close()
        memory.close()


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
    parser = argparse.ArgumentParser(prog="jarvis", description="A local-first assistant.")
    parser.add_argument("command", nargs="?", choices=["chat", "doctor"], default="chat")
    parser.add_argument("--config", type=Path, help="path to a config file")
    parser.add_argument("--version", action="version", version=__version__)
    options = parser.parse_args()
    try:
        config = load_config(options.config)
    except ConfigError as error:
        sys.exit(f"Configuration problem: {error}")
    try:
        sys.exit(asyncio.run(chat(config) if options.command == "chat" else doctor(config)))
    except KeyboardInterrupt:
        sys.exit(130)
