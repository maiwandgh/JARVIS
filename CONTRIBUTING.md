# Contributing

Thanks for helping. The project is young, so small, focused changes are the most useful.

## Set up

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
pytest
```

The tests need no model server, network or API key.

## Find your way around

| File in `src/jarvis/` | Job |
| --- | --- |
| `types.py` | Messages, tool calls and the events every interface consumes |
| `assistant.py` | The core loop |
| `model.py` | Talks to the language model |
| `memory.py` | SQLite storage |
| `tools.py` | Built-in tools and the permission gate |
| `skills.py` | Loads skills, tracks the running one and its notes |
| `builtin_skills/` | The skills that come with JARVIS, one file each |
| `config.py` | Settings |
| `cli.py` | The terminal interface and commands |
| `voice.py` | Push-to-talk recording, transcription and speech |

Read [the architecture](docs/architecture.md) before changing how these fit together.

## Write a skill

A skill is one Markdown file, so it is a good first contribution. Try it in `~/.jarvis/skills/`, then add it to `src/jarvis/builtin_skills/`.

```text
+++
name = "Packing List"
description = "Makes a packing list for a trip."
tools = ["get_time"]
+++
Ask where the user is going and for how long, one question at a time.
Then write a packing list with at most 20 items.
```

`tools` lists the only tools the skill can use, and the code enforces it. Tools that need confirmation still ask. Add `save_note` if the skill should remember things between runs.

A skill that runs over days can have steps. The model sees one step at a time, chosen by the last note saved:

- `## Start` applies until the first note is saved.
- `## After idea` applies once the last note is of the kind `idea`.
- `## After idea (saves task)` also saves the reply as a `task` note.

[Money Coach](src/jarvis/builtin_skills/money-coach.md) is a full example. Read a skill from someone else before you use it, because it is a set of instructions for your assistant.

## Make a change

New here? Pick a [good first issue](https://github.com/maiwandgh/JARVIS/labels/good%20first%20issue) and comment that you are working on it.

1. For anything larger than a fix, open an issue first so we can agree on the approach.
2. Create a branch and keep it to one topic.
3. Add a test that fails without your change.
4. Run `ruff check .`, `ruff format .` and `pytest`.
5. Open a pull request that says what changed and why.

## Rules worth knowing

- **Describe only what exists.** Update the README status table when a feature works, not before. Do not add empty folders or stub modules for future work.
- **The core stays independent.** `assistant.py` must not import an interface, a specific model provider or a device library.
- **Choose a tool's risk carefully.** Use `Risk.CONFIRM` for anything that deletes, sends, spends, unlocks, or changes something outside the assistant's own memory. If unsure, use it.
- **Justify new dependencies.** Say what the package saves us, and check its licence. GPL packages and non-commercial models must stay optional; see [technology choices](docs/technology.md).
- **Record big decisions** in [the decision log](docs/decisions.md).
- **Never commit** keys, tokens, recordings or personal data, including in tests.
- **Use only voices and assets you have the right to share.** No film audio and no cloned voices of real people.

## Conduct

Be respectful, assume good faith and criticise code, not people. Maintainers may remove comments or contributors that make the project unpleasant for others.

By contributing you agree that your work is licensed under Apache 2.0.
