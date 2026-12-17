import os
import sys
import threading
import time
import urllib.request

import webview

ROOT_DIR = getattr(sys, "_MEIPASS", os.path.abspath(os.path.dirname(__file__)))
BACKEND_DIR = os.path.join(ROOT_DIR, "backend")
ICON_PATH = os.path.join(ROOT_DIR, "assets", "darzidesk.ico")
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

# Ensure SQLite DB is stored in a writable local directory even when bundled as an .exe
if getattr(sys, "frozen", False):
    data_dir = os.path.join(os.path.dirname(sys.executable), "data")
    os.makedirs(data_dir, exist_ok=True)
    os.environ.setdefault(
        "SQLALCHEMY_DATABASE_URI",
        f"sqlite:///{os.path.join(data_dir, 'darzidesk.db').replace(os.sep, '/')}",
    )

from app import create_app  # noqa: E402
from seed import seed_database  # noqa: E402

HOST = "127.0.0.1"
PORT = 5000

SPLASH_HTML = """<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <style>
    body {
      margin: 0;
      height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: #FAF8F2;
      color: #18181B;
      font-family: "Plus Jakarta Sans", "Segoe UI", sans-serif;
    }
    .badge {
      width: 56px;
      height: 56px;
      border-radius: 16px;
      background: #F6E266;
      border: 2px solid #18181B;
      box-shadow: 3px 3px 0px #18181B;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 18px;
    }
    h1 { margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.02em; }
    p { margin: 8px 0 0; font-size: 13px; color: #6B6963; font-weight: 600; }
  </style>
</head>
<body>
  <div class="badge">
    <svg width="26" height="26" viewBox="0 0 16 16" fill="none">
      <circle cx="4" cy="12" r="2.1" stroke="#18181B" stroke-width="1.5"/>
      <circle cx="12" cy="12" r="2.1" stroke="#18181B" stroke-width="1.5"/>
      <path d="M5.4 10.3L11.5 2.2M10.6 10.3L4.5 2.2" stroke="#18181B" stroke-width="1.5" stroke-linecap="square"/>
    </svg>
  </div>
  <h1>DarziDesk</h1>
  <p>Starting local atelier workspace...</p>
</body>
</html>"""


def _start_server(flask_app) -> None:
    flask_app.run(host=HOST, port=PORT, debug=False, use_reloader=False, threaded=True)


def _wait_for_server(timeout_seconds: float = 12.0) -> bool:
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


def _boot_and_redirect(window) -> None:
    seed_database()
    flask_app = create_app()
    server_thread = threading.Thread(target=_start_server, args=(flask_app,), daemon=True)
    server_thread.start()

    if _wait_for_server():
        window.load_url(f"http://{HOST}:{PORT}")
    else:
        window.load_html(
            "<body style='font-family:sans-serif;padding:40px'><h2>DarziDesk failed to start</h2>"
            "<p>Backend did not respond on 127.0.0.1:5000.</p></body>"
        )


def main() -> None:
    window = webview.create_window(
        "DarziDesk — Tailor Shop Workspace",
        html=SPLASH_HTML,
        width=1440,
        height=900,
        min_size=(1100, 720),
    )

    boot_thread = threading.Thread(target=_boot_and_redirect, args=(window,), daemon=True)
    boot_thread.start()

    start_kwargs = {}
    if os.path.exists(ICON_PATH):
        start_kwargs["icon"] = ICON_PATH
    try:
        webview.start(**start_kwargs)
    except TypeError:
        webview.start()


if __name__ == "__main__":
    main()
