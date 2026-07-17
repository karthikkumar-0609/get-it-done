from app.config import Settings


def test_settings_parses_comma_separated_allowed_origins(monkeypatch):
    monkeypatch.setenv("ALLOWED_ORIGINS", "http://localhost:5173,https://example.com")

    settings = Settings(_env_file=None)

    assert settings.allowed_origins == ["http://localhost:5173", "https://example.com"]
