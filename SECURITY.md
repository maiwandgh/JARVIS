# Security

An assistant that can act on your behalf deserves more suspicion than a normal app.

## Reporting a problem

Please do not open a public issue. Use **Security > Report a vulnerability** on the GitHub repository. If that button is missing, open an issue that asks for a private contact and contains no details.

## What is protected today

- Tools marked `CONFIRM` run only after a yes. An interface that cannot ask is refused.
- API keys come only from the environment, and the config file rejects them.
- The memory file is created with owner-only permissions on macOS and Linux.

## Known limits

- **The memory database is not encrypted.** Use full-disk encryption.
- **Prompt injection is unsolved everywhere.** Text from a web page or email can try to steer the model. The prompt tells the model to ignore such text, but that is only a hint. The permission gate is the real defence.
- **`SAFE` tools run without asking**, so the model may save an unwanted fact.
- **There is no sandbox.** Tools run with your user's full access. Shell access and third-party tools must not be added until phase 3 provides isolation.
