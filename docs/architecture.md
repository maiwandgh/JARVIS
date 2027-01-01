# Architecture

## The idea in plain English

Think of JARVIS as a brain with interchangeable senses and hands. The brain takes in text, considers what it remembers, asks a language model what to do, and uses tools. It does not know whether the words came from a keyboard or a microphone, or whether the answer will be printed, spoken or drawn in 3D.

That separation matters most. It lets us add voice or a hologram later without touching the brain.

## What exists today

```mermaid
flowchart LR
    You([You]) <--> CLI[Terminal<br/>cli.py]
    CLI -- text --> Core[Assistant loop<br/>assistant.py]
    Core -- events --> CLI
    Core <--> Model[Model adapter<br/>model.py]
    Model <--> Server[(Ollama or any<br/>compatible server)]
    Core <--> Memory[Memory<br/>memory.py + SQLite]
    Core <--> Skills[Skills<br/>skills.py + files]
    Skills <--> Memory
    Core --> Gate{Permission gate<br/>tools.py}
    Gate --> Tools[Built-in tools]
    Gate -. asks .-> CLI
    Mic([Microphone]) --> Voice[Push-to-talk<br/>voice.py]
    Voice -- text --> Core
    Core -- events --> Voice
    Voice --> Loud([Speaker])
```

One turn goes like this:

1. The interface passes your text to `Assistant.respond()`.
2. The core adds the persona, matching saved facts and the last ten exchanges.
3. The model streams back words, tool requests or both. Words are passed on immediately.
4. Each tool request goes through the permission gate. The result returns to the model.
5. Steps 3 and 4 repeat, for at most five rounds of tools, until the model answers.
6. The finished exchange is saved. If something fails midway, nothing is saved.

### The event stream

`respond()` does not return a finished answer. It yields events: `TextDelta`, `ToolStarted`, `ToolFinished`, `TurnFinished`. The terminal prints them. A voice interface would speak each sentence as it completes. A 3D interface would animate a tool while it runs. Streaming is built in from the first version because natural conversation depends on it and it is painful to add later.

### The permission gate

The model never runs anything. It asks, and `ToolRegistry` decides. Every tool declares a risk: `SAFE` runs, `CONFIRM` needs a yes from the person. With no way to ask, the answer is no. This is ordinary code, so a persuasive prompt cannot talk it round.

### Skills

A skill is a file of instructions with a list of tools. Starting one is ordinary code that matches "run" and a name, so the model cannot start one itself. While it runs, only the tools it lists are offered, and the registry refuses any others. Its notes are kept apart from saved facts, and the code uses the last one to choose which step the model sees.

## Where it is going

Nothing in this section is built yet.

```mermaid
flowchart TB
    subgraph Interfaces
        T[Terminal]
        V[Voice]
        P[Phone]
        H[3D interface]
    end
    subgraph Service[Always-on local service]
        API[Authenticated WebSocket API]
        S[Sessions and presence]
        C[Core loop]
        J[Scheduler and triggers]
        G{Permission gate<br/>and audit log}
    end
    subgraph Capabilities
        M[Models: language, vision]
        Mem[Memory: facts, meaning, history]
        X[MCP servers: computer, home, web, calendar]
    end
    Interfaces <--> API
    API <--> S <--> C
    J --> C
    C <--> M
    C <--> Mem
    C --> G --> X
```

| Goal | How the design supports it |
| --- | --- |
| **Real-time voice** (phase 2, push-to-talk built) | A pipeline around the core: detect speech, transcribe, stream the reply, speak each sentence as it arrives. Interrupting stops the event stream. |
| **Persistent memory** (phases 1 to 3) | `Memory` hides its storage. Search by meaning can be added behind the same `search()` method. |
| **Context** (phases 3 to 5) | The service tracks which room, device and activity you are in, and adds that to the prompt the way facts are added now. |
| **Consistent personality** | One persona, owned by the core and used by every interface and model. |
| **Tools and automation** (phase 3) | External tools join through MCP, an open standard for connecting assistants to tools. They pass through the same gate. |
| **Devices** (phase 4) | Home Assistant handles the brands and protocols. JARVIS talks only to Home Assistant. |
| **Real-time information** (phases 3 and 4) | Tools fetch it on request. A scheduler lets events, such as a doorbell, start a turn. |
| **Images and video** (phase 5) | Message content becomes a list of text and image parts. Video starts as sampled frames. |
| **3D and holographic display** (phases 6 and 7) | A web client that draws the event stream. Different displays are different cameras on the same scene. |

### Speed target for voice

Conversation starts to feel slow at around one second of silence. This is a design budget, not a measurement:

| Step | Target |
| --- | --- |
| Notice you stopped talking | 300 ms |
| Finish transcribing | 200 ms |
| First sentence from the model | 400 ms |
| First sound | 150 ms |

A laptop with a local model may miss it at first. Phase 2 will measure every step, so we improve the slowest one.

### Trust boundaries

1. **You** are the only source of authority.
2. **The model** is capable but unreliable. It proposes.
3. **Tool results**, web pages, emails and camera images are untrusted information, never instructions.
4. **Other devices** on the network must authenticate before phase 3 listens beyond this computer.

## Known limits of this version

- Fact search matches words, not meaning. "Vehicle" will not find "car".
- Only the last ten exchanges are sent to the model. Older ones are stored but not used.
- Everything is one conversation for one user.
- Messages are text only. Phase 5 will change `Message.content`.
- Database calls are synchronous, which is fine for one user on local disk.
- An interrupted reply is not saved. Voice will need to record what was actually said aloud.
