import pytest

from jarvis.config import ConfigError, load_config
from jarvis.memory import Memory


def test_memory_survives_reopening(tmp_path):
    path = tmp_path / "data" / "memory.db"
    first = Memory(path)
    first.remember("Works at the library")
    first.add_turn("Hi", "Hello")
    first.close()
    second = Memory(path)
    assert second.search("working")[0].content == "Works at the library"
    assert len(second.recent_messages()) == 2
    assert path.stat().st_mode & 0o077 == 0


def test_search_handles_punctuation_and_empty_queries():
    memory = Memory(":memory:")
    memory.remember("Bike lock is under the stairs")
    assert memory.search('where\'s my "bike" AND (lock)?')
    assert memory.search("what is it?") == []


def test_api_key_comes_from_environment_and_is_not_printed(tmp_path, monkeypatch):
    monkeypatch.setenv("JARVIS_API_KEY", "not-a-real-key")
    path = tmp_path / "config.toml"
    path.write_text('[model]\nname = "other"\n')
    config = load_config(path)
    assert (config.model.name, config.model.api_key) == ("other", "not-a-real-key")
    assert "not-a-real-key" not in repr(config)


@pytest.mark.parametrize("text", ["nme = 'x'", "not toml", "[model]\napi_key = 'x'"])
def test_bad_config_is_rejected(tmp_path, text):
    path = tmp_path / "config.toml"
    path.write_text(text)
    with pytest.raises(ConfigError):
        load_config(path)
