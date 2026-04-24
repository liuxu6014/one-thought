from app.config import CONTENT_DIR, SAVE_DIR


def test_backend_paths_point_inside_backend_directory() -> None:
    assert CONTENT_DIR.parent.name == "backend"
    assert SAVE_DIR.parent.parent.name == "backend"
    assert CONTENT_DIR.name == "content"
    assert SAVE_DIR.name == "saves"
