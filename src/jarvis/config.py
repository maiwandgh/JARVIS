"""Settings from ~/.jarvis/config.toml, with secrets taken only from the environment."""

import os
import tomllib
from dataclasses import dataclass, field
from pathlib import Path

DEFAULT_PATH = Path("~/.jarvis/config.toml")


class ConfigError(Exception):
    pass


@dataclass(frozen=True, slots=True)
class ModelConfig:
    base_url: str = "http://localhost:11434/v1"
    name: str = "qwen3:8b"
    timeout_seconds: float = 120
    api_key: str | None = field(default=None, repr=False)


@dataclass(frozen=True, slots=True)
class VoiceConfig:
    transcription_model: str = "base.en"


@dataclass(frozen=True, slots=True)
class Config:
    name: str = "Jarvis"
    data_dir: Path = Path("~/.jarvis")
    model: ModelConfig = field(default_factory=ModelConfig)
    voice: VoiceConfig = field(default_factory=VoiceConfig)


def load_config(path: Path | None = None) -> Config:
    """Load settings. A missing default file is fine; a missing explicit file is an error."""
    source = (path or DEFAULT_PATH).expanduser()
    raw: dict = {}
    if source.exists():
        try:
            raw = tomllib.loads(source.read_text(encoding="utf-8"))
        except tomllib.TOMLDecodeError as error:
            raise ConfigError(f"{source} is not valid TOML: {error}") from error
    elif path is not None:
        raise ConfigError(f"Config file not found: {source}")

    model = raw.pop("model", {})
    voice = raw.pop("voice", {})
    for name, section in (("model", model), ("voice", voice)):
        if not isinstance(section, dict):
            raise ConfigError(f"'{name}' must be a [{name}] section")
    _reject_unknown(raw, {"name", "data_dir"}, "top level")
    _reject_unknown(model, {"base_url", "name", "timeout_seconds"}, "[model]")
    _reject_unknown(voice, {"transcription_model"}, "[voice]")

    return Config(
        name=raw.get("name", "Jarvis"),
        data_dir=Path(raw.get("data_dir", "~/.jarvis")).expanduser(),
        model=ModelConfig(**model, api_key=os.environ.get("JARVIS_API_KEY") or None),
        voice=VoiceConfig(**voice),
    )


def _reject_unknown(section: dict, known: set[str], where: str) -> None:
    if unknown := sorted(set(section) - known):
        raise ConfigError(f"Unknown setting at {where}: {', '.join(unknown)}")
