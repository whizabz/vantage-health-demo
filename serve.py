#!/usr/bin/env python3
"""Local preview of ./site that refreshes open pages when a file changes.

    python3 serve.py [port]        # http://localhost:5173

The refresh script is added to pages as they're served; the files themselves aren't touched.
A change to styles only swaps the stylesheets, so the page keeps its state. Anything else reloads
the page and returns to the same scroll position. Standard library only. Windows: serve.ps1
(no auto-refresh).
"""
import json
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

ROOT = Path(__file__).resolve().parent / "site"

SNIPPET = b"""<script>
/* Added by serve.py for local preview only. */
(() => {
  const KEY = "serve-scroll:" + location.pathname;
  const y = sessionStorage.getItem(KEY);
  if (y !== null) { sessionStorage.removeItem(KEY); addEventListener("load", () => setTimeout(() => scrollTo({ top: +y, behavior: "instant" }), 100)); }
  let seen;
  const check = async () => {
    try {
      const now = await (await fetch("/__changes?page=" + encodeURIComponent(location.pathname), { cache: "no-store" })).json();
      if (seen && now.other !== seen.other) { sessionStorage.setItem(KEY, scrollY); location.reload(); return; }
      if (seen && now.css !== seen.css) {
        document.querySelectorAll('link[rel="stylesheet"]').forEach((link) => {
          const url = new URL(link.href);
          if (url.origin !== location.origin) return;
          url.searchParams.set("v", now.css);
          const next = link.cloneNode();
          next.href = url;
          next.onload = () => link.remove(); // the old styles stay until the new ones arrive
          link.after(next);
        });
      }
      seen = now;
    } catch {} // the server is restarting; try again
    setTimeout(check, 700);
  };
  check();
})();
</script>
"""


def changes(page):
    """Fingerprints of the files behind a page: the prototype, or the pages about it in bts/.

    Kept apart so that new screenshots, written into bts/ while the prototype is open to take
    them, don't reload the prototype."""
    in_bts = page.startswith("/bts/")
    seen = {"css": [], "other": []}
    for path in sorted(ROOT.rglob("*")):
        parts = path.relative_to(ROOT).parts
        if any(part.startswith(".") for part in parts) or (parts[0] == "bts") != in_bts:
            continue
        try:
            info = path.stat()
        except OSError:  # removed while being listed
            continue
        if path.is_file():
            seen["css" if path.suffix == ".css" else "other"].append((str(path), info.st_mtime_ns, info.st_size))
    return {kind: str(hash(tuple(files))) for kind, files in seen.items()}


class Preview(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        url = urlsplit(self.path)
        if url.path == "/__changes":
            page = parse_qs(url.query).get("page", ["/"])[0]
            return self.send(json.dumps(changes(page)).encode(), "application/json")
        path = Path(self.translate_path(self.path))
        if path.is_dir() and url.path.endswith("/"):
            path = path / "index.html"
        if path.suffix == ".html" and path.is_file():
            html = path.read_bytes()
            at = html.rfind(b"</body>")
            at = len(html) if at < 0 else at
            return self.send(html[:at] + SNIPPET + html[at:], "text/html; charset=utf-8")
        return super().do_GET()

    def send(self, body, content_type):
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, format, *args):
        if "/__changes" not in self.path:
            super().log_message(format, *args)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5173
    print(f"Serving {ROOT} at http://localhost:{port}/ (pages refresh when files change)", flush=True)
    try:
        ThreadingHTTPServer(("127.0.0.1", port), Preview).serve_forever()
    except KeyboardInterrupt:
        pass
