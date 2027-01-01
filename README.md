# JARVIS

An open-source personal assistant that runs on your own hardware, remembers what matters, and acts only with your permission.

> **Status: early foundation (v0.2).** Today this is an assistant in a terminal, with memory, a few built-in tools and basic push-to-talk voice. Device control, vision and the 3D interface are planned, not built. The [status table](#status) is the honest list.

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
| Push-to-talk voice | Experimental: automated tests pass, not yet tried with a real microphone |
| Flip finder: eBay scan, and a deal and scam check for any site | Experimental: automated tests pass, not yet tried with a real eBay account |
| Hands-free voice, interruption, wake word | Planned, [phase 2](docs/roadmap.md) |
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

### Voice (experimental)

```bash
pip install -e ".[voice]"
jarvis voice
```

Press Enter, speak, and press Enter again. The first run downloads a speech model; after that, transcription happens on your computer. macOS uses its built-in voice, and your terminal app will ask for microphone access. Linux needs `espeak-ng` and PortAudio. On a Mac with Python 3.14, you need macOS 14 or newer. Windows voice is not supported yet.

### Flip finder (experimental)

```bash
jarvis flip scan "nintendo switch oled" --max 180              # newest eBay deals
jarvis flip scan "nintendo switch oled" --max 180 --watch 30   # again every 30 minutes
jarvis flip check "nintendo switch oled" --price 120 --sold 210 --text "paste the description"
```

Each result is marked BUY, CHECK, AVOID (likely scam or fake) or SKIP, with the profit after eBay fees and postage.

- **eBay** is scanned through its official API. Get keys at [developer.ebay.com](https://developer.ebay.com) and set `EBAY_CLIENT_ID` and `EBAY_CLIENT_SECRET`. eBay restricts production use, so your account may need approval.
- **Facebook, OfferUp, Depop, Vinted and Mercari** offer no public search API. `scan` prints a search link for each, and `check` judges any listing you find. With `--sold`, `check` needs no keys.
- **Resale prices are estimates** from current asking prices, because eBay limits access to sold data. Look at sold listings and pass `--sold` before spending real money.
- **Scam checks are warning signs, not proof.** A clean result does not mean a listing is safe.

### Settings

To change the model or name, copy [`config.example.toml`](config.example.toml) to `~/.jarvis/config.toml`. For a hosted model, set `base_url` there and put the key in the `JARVIS_API_KEY` environment variable.

## Privacy

Conversations and facts are stored in `~/.jarvis/memory.db` on your computer. The file is readable only by your user account on macOS and Linux, but it is not encrypted. With a local model your conversations stay on your machine. Voice recordings are transcribed locally and never saved. `jarvis flip` sends your search words to eBay when you have set its keys. With a hosted model, your messages, recent history and any matching facts are sent to that provider.

## Documentation

- [Architecture](docs/architecture.md): how it works now and how it grows
- [Roadmap](docs/roadmap.md): phases, and what "done" means for each
- [Technology choices](docs/technology.md): software and hardware, with reasons
- [Decision log](docs/decisions.md): what was decided and what would change it
- [Contributing](CONTRIBUTING.md), with [starter tasks](https://github.com/maiwandgh/JARVIS/labels/good%20first%20issue), and [security](SECURITY.md)

## Licence

[Apache License 2.0](LICENSE).

This is an independent fan-inspired project. It is not affiliated with or endorsed by Marvel or Disney, and it uses no film assets, dialogue or voices.
