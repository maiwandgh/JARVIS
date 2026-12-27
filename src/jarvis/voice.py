"""Push-to-talk voice: record, transcribe locally, and speak the reply sentence by sentence."""

import asyncio
import re
import shutil
import sys
from collections.abc import AsyncIterator, Awaitable, Callable
from typing import Any, Protocol

from jarvis.types import Event, TextDelta, ToolFinished, ToolStarted

SAMPLE_RATE = 16_000  # What Whisper expects.

SPOKEN_STYLE = """\
Your reply will be read aloud. Use short, plain sentences.
Do not use lists, headings, code, emoji or other formatting."""


class VoiceError(Exception):
    """Voice cannot work on this computer as it is set up."""


class Listener(Protocol):
    def start(self) -> None: ...

    async def stop(self) -> str:
        """Stop recording and return what was said, or "" if nothing was."""
        ...


class Speaker(Protocol):
    async def say(self, text: str) -> None:
        """Speak `text`, returning when it has finished."""
        ...


class WhisperListener:
    """Records the default microphone and transcribes on this computer."""

    def __init__(self, model: str):
        try:
            import sounddevice
            from faster_whisper import WhisperModel
        except (ImportError, OSError) as error:
            raise VoiceError(
                f'Voice support is not ready ({error}). Try: pip install -e ".[voice]"'
            ) from error
        self._audio = sounddevice
        try:
            self._model = WhisperModel(model, device="cpu", compute_type="int8")
        except Exception as error:  # Download, disk and model-name problems all land here.
            raise VoiceError(f"Could not load speech model {model}: {error}") from error
        self._chunks: list[Any] = []
        self._stream: Any = None

    def start(self) -> None:
        self._chunks = []

        def keep(data, frames, time, status) -> None:
            self._chunks.append(data[:, 0].copy())

        try:
            self._stream = self._audio.InputStream(
                samplerate=SAMPLE_RATE, channels=1, dtype="float32", callback=keep
            )
            self._stream.start()
        except self._audio.PortAudioError as error:
            raise VoiceError(f"Could not use the microphone: {error}") from error

    async def stop(self) -> str:
        self._stream.stop()
        self._stream.close()
        return await asyncio.to_thread(self._transcribe)

    def _transcribe(self) -> str:
        import numpy

        if not self._chunks:
            return ""
        # The filter drops silence, which Whisper otherwise tends to fill with invented words.
        segments, _ = self._model.transcribe(numpy.concatenate(self._chunks), vad_filter=True)
        return " ".join(segment.text.strip() for segment in segments).strip()


class SystemSpeaker:
    """Uses the voice that comes with macOS, or eSpeak on Linux."""

    def __init__(self) -> None:
        if sys.platform == "darwin":
            self._command = ["say", "-f", "-"]
        elif path := shutil.which("espeak-ng") or shutil.which("espeak"):
            self._command = [path, "--stdin"]
        else:
            raise VoiceError("No system voice found. On Linux, install espeak-ng.")

    async def say(self, text: str) -> None:
        # Text goes through stdin so that it can never be read as a command option.
        process = await asyncio.create_subprocess_exec(
            *self._command, stdin=asyncio.subprocess.PIPE
        )
        try:
            await process.communicate(text.encode())
        finally:
            if process.returncode is None:
                process.kill()


def take_sentences(text: str) -> tuple[list[str], str]:
    """Split off finished sentences, returning them and the unfinished remainder."""
    *finished, rest = re.split(r"(?<=[.!?])\s+|\n+", text)
    return [sentence.strip() for sentence in finished if sentence.strip()], rest


async def speak_reply(
    events: AsyncIterator[Event], speaker: Speaker, show: Callable[[str], None]
) -> None:
    """Show the reply as it streams, speaking each sentence while the next is generated."""
    queue: asyncio.Queue[str | None] = asyncio.Queue()

    async def play() -> None:
        while (sentence := await queue.get()) is not None:
            await speaker.say(sentence)

    async def read() -> None:
        pending = ""
        async for event in events:
            match event:
                case TextDelta(text=text):
                    show(text)
                    sentences, pending = take_sentences(pending + text)
                    for sentence in sentences:
                        queue.put_nowait(sentence)
                case ToolStarted(call=call):
                    # Say what came before the tool, without waiting for a full stop.
                    if pending.strip():
                        queue.put_nowait(pending.strip())
                    pending = ""
                    show(f"\n  [{call.name}]")
                case ToolFinished(ok=ok, result=result):
                    show(" ok\n" if ok else f" failed: {result}\n")
        if pending.strip():
            queue.put_nowait(pending.strip())
        queue.put_nowait(None)

    playing = asyncio.create_task(play())
    try:
        await read()
        await playing
    finally:
        playing.cancel()


async def listen_once(listener: Listener, ask: Callable[[str], Awaitable[str]]) -> str | None:
    """Record between two presses of Enter. Returns None if the person asked to leave."""
    if await ask("\nPress Enter to talk, or type /quit: ") in {"/quit", "/exit"}:
        return None
    listener.start()
    try:
        await ask("Listening. Press Enter when done. ")
    finally:
        text = await listener.stop()
    return text
