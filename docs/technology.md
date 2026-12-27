# Technology choices

Only the first table is in use. The rest are recommendations to be tested in their phase. Checked December 2026; this field moves fast, so check again before adopting one.

## In use now

| Choice | Why | Alternatives considered |
| --- | --- | --- |
| **Python 3.11+** | Nearly every speech, vision and AI library supports it first. | TypeScript: good for interfaces, weaker for local audio and AI. Rust: faster, but slower to develop. |
| **OpenAI-compatible HTTP API** | A shared format supported by Ollama, LM Studio, llama.cpp, vLLM and many hosted providers. One adapter covers all of them. | A separate library per provider, or a large framework that hides the loop we need to control. |
| **Ollama** (recommended server) | Free, simple to install, runs on macOS, Windows and Linux. | LM Studio and llama.cpp also work by changing one setting. |
| **Qwen3 8B** (default model) | Openly licensed, handles tool requests, and fits on ordinary hardware. | Newer or larger models may do better. Phase 1's test set should decide, not this table. |
| **SQLite with full-text search** | One file, no server, included with Python, easy to back up. | Postgres or a vector database: extra services with no benefit for one person. |
| **faster-whisper** (optional) | Transcribes speech on an ordinary CPU, and is MIT licensed. | NVIDIA Parakeet and Apple-optimised versions, to compare in phase 2. |
| **System voice** (optional) | `say` on macOS and eSpeak on Linux need no model download. It sounds robotic. | Kokoro is the planned upgrade. |
| **httpx, pytest, Ruff** | Streaming HTTP, tests and formatting. `httpx` is the only package needed to run. | |

## Planned: voice

| Job | First choice | Licence note |
| --- | --- | --- |
| Detect speech | Silero VAD | MIT |
| Text to speech | Kokoro (82M), small enough for a CPU | Weights are Apache 2.0. It can use espeak-ng, which is GPL. |
| Lightweight speech | Piper, for a Raspberry Pi | The maintained version is GPL, so it must stay optional and run separately |
| Wake word | openWakeWord, which has a "hey jarvis" model | Code is Apache 2.0, but its **pre-trained models are non-commercial**. Train our own or keep it an optional download. |

## Planned: everything else

| Job | First choice | Why |
| --- | --- | --- |
| External tools | Model Context Protocol (MCP) | An open standard with many existing servers, so we write fewer integrations |
| Smart home | Home Assistant | Free and local, supports a huge range of devices, and has an official MCP server |
| Service API | FastAPI with WebSockets | Well documented, and carries audio and events both ways |
| Search by meaning | sqlite-vec with a small embedding model | Keeps memory in the same file |
| Vision | An open vision-language model through the same API | No new integration |
| 3D interface | Three.js with TypeScript | Runs in any browser, including phones and headsets through WebXR |
| Hand tracking | MediaPipe | Works with an ordinary webcam |

## Hardware

Start with the computer you have. Buy something only when a phase needs it.

| Stage | What you need |
| --- | --- |
| Now | A computer with 16 GB RAM is comfortable for an 8B model. With 8 GB, use a 4B model. Apple Silicon or an NVIDIA GPU makes replies much faster. |
| Voice | Built-in microphone and headphones first. Later, a USB speakerphone with echo cancellation, so it does not hear itself. |
| Always on | A used mini PC, or your main computer. A Raspberry Pi 5 suits Home Assistant and room microphones, not the language model. |
| 3D | Any screen and webcam |
| Holographic-style | A clear acrylic sheet angled over a spare monitor or tablet. Headsets and light-field displays are optional. |

## Cost

The current version and the plan above need no paid API. A hosted model is a reasonable optional upgrade for hard questions, at the cost of sending that conversation to a provider.

## References

- [openWakeWord licences](https://github.com/dscripka/openWakeWord#license)
- [Kokoro](https://github.com/hexgrad/kokoro)
- [Piper (maintained version)](https://github.com/OHF-Voice/piper1-gpl)
- [faster-whisper](https://github.com/SYSTRAN/faster-whisper)
- [Home Assistant MCP server](https://www.home-assistant.io/integrations/mcp_server/)
