# JARVIS

An open-source personal assistant that runs on your own hardware, remembers what matters, and acts only with your permission.

> **Status: early foundation (v0.1).** Today this is a text assistant in a terminal, with memory and a few built-in tools. Voice, device control, vision and the 3D interface are planned, not built. The [status table](#status) is the honest list.

## Vision

You walk into a room and speak normally. The assistant knows who you are, what you were working on and what "that" refers to. It looks things up, handles tasks, controls your devices with your permission, and shows information on an interactive display that will one day feel holographic.

That is years of work. This repository builds towards it in phases, each of which has to be useful by itself.

## Principles

1. **Local first.** It works without paid APIs. Hosted models are optional.
2. **Permission is enforced by code.** The model can ask to do something. It cannot decide that it is allowed to.
3. **One brain, many faces.** Terminal, voice, phone and 3D interfaces share a single core.
4. **Replaceable parts.** Models improve monthly. Swapping one should not require a rewrite.
5. **No pretend features.** If it is not in the code and tested, the documentation says "planned".

## Status

| Capability | State |
| --- | --- |
| Streaming text conversation in a terminal | Working |
| Conversation history that survives restarts | Working |
| Saved facts, found by keyword | Working |
| Tool use, with confirmation for risky actions | Working (4 built-in tools) |
| Any OpenAI-compatible model server | Implemented; tested against simulated servers only so far |
| Streaming voice conversation, wake word | Planned, [phase 2](docs/roadmap.md) |
| Always-on service, computer control, MCP tools | Planned, phase 3 |
| Smart home, phone, calendar and other services | Planned, phase 4 |
| Images, screen and camera understanding | Planned, phase 5 |
| 3D interface | Planned, phase 6 |
| Holographic-style display and gestures | Research, phase 7 |

## Quick start

You need Python 3.11 or newer and a model server. [Ollama](https://ollama.com) is the simplest.

```bash
ollama pull qwen3:8b        # with under 16 GB of RAM, use qwen3:4b (see below)

git clone https://github.com/maiwandgh/JARVIS.git
cd JARVIS
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -e .

jarvis doctor               # checks the model server and model
jarvis                      # starts a conversation
```

Try "Remember that my bike lock is under the stairs", quit, start again, and ask where it is.

To change the model or name, copy [`config.example.toml`](config.example.toml) to `~/.jarvis/config.toml`. For a hosted model, set `base_url` there and put the key in the `JARVIS_API_KEY` environment variable.

## Privacy

Conversations and facts are stored in `~/.jarvis/memory.db` on your computer. The file is readable only by your user account on macOS and Linux, but it is not encrypted. With a local model nothing leaves your machine. With a hosted model, your messages, recent history and any matching facts are sent to that provider.

## Documentation

- [Architecture](docs/architecture.md): how it works now and how it grows
- [Roadmap](docs/roadmap.md): phases, and what "done" means for each
- [Technology choices](docs/technology.md): software and hardware, with reasons
- [Decision log](docs/decisions.md): what was decided and what would change it
- [Contributing](CONTRIBUTING.md) and [security](SECURITY.md)

## Licence

[Apache License 2.0](LICENSE).

This is an independent fan-inspired project. It is not affiliated with or endorsed by Marvel or Disney, and it uses no film assets, dialogue or voices.
