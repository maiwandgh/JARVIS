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
| `config.py` | Settings |
| `cli.py` | The terminal interface and commands |
| `flip.py` | Finds and judges things to resell |
| `voice.py` | Push-to-talk recording, transcription and speech |

Read [the architecture](docs/architecture.md) before changing how these fit together.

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
