import os
import sys
import threading
import time
import urllib.request

import webview

ROOT_DIR = getattr(sys, "_MEIPASS", os.path.abspath(os.path.dirname(__file__)))
BACKEND_DIR = os.path.join(ROOT_DIR, "backend")
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

# Ensure SQLite DB is stored in a writable local directory even when bundled as an .exe
if getattr(sys, "frozen", False):
    exe_dir = os.path.dirname(sys.executable)
    os.environ.setdefault(
        "SQLALCHEMY_DATABASE_URI",
        f"sqlite:///{os.path.join(exe_dir, 'darzidesk.db').replace(os.sep, '/')}",
    )

from app import create_app  # noqa: E402
from seed import seed_database  # noqa: E402

HOST = "127.0.0.1"
PORT = 5000


def _start_server(flask_app) -> None:
    flask_app.run(host=HOST, port=PORT, debug=False, use_reloader=False, threaded=True)


def _wait_for_server(timeout_seconds: float = 10.0) -> bool:
    deadline = time.time() + timeout_seconds
    url = f"http://{HOST}:{PORT}/health"
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=1) as resp:
                if resp.status == 200:
                    return True
        except Exception:
            time.sleep(0.15)
    return False


def main() -> None:
    seed_database()
    flask_app = create_app()

    server_thread = threading.Thread(target=_start_server, args=(flask_app,), daemon=True)
    server_thread.start()

    if not _wait_for_server():
        print(
            f"ERROR: DarziDesk backend failed to respond at http://{HOST}:{PORT}/health within 10s.",
            file=sys.stderr,
        )
        sys.exit(1)

    webview.create_window(
        "DarziDesk — Tailor Shop Management System",
        f"http://{HOST}:{PORT}",
        width=1440,
        height=900,
        min_size=(1100, 720),
    )
    webview.start()


if __name__ == "__main__":
    main()
