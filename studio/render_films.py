#!/usr/bin/env python3
"""纯代码建模成片渲染：film.html（Three.js 场景）→ 无头 Chromium 逐帧 → ffmpeg → 9:16 8s MP4
用法:
  python3 render_films.py preview 2026-12-18 1         # 三个时间点样张 → out/preview/
  python3 render_films.py full                         # 45 条全渲染 → ../films/YYYY-MM-DD/clipN.mp4
  python3 render_films.py full 2026-12-18 1            # 只渲染指定一条
"""
import base64
import http.server
import os
import shutil
import json
import socketserver
import subprocess
import sys
import threading
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"
FILMS = HERE.parent / "films"
def _find_chrome():
    """优先用环境变量 CHROME_PATH；未设置时用系统/Playwright 自带的 Chromium，找不到返回 None 交给 Playwright 默认。"""
    env = os.environ.get("CHROME_PATH")
    if env and Path(env).exists():
        return env
    for c in ("/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome",
              "/opt/vm/preinstall/ms-playwright/chromium-1169/chrome-linux/chrome"):
        if Path(c).exists():
            return c
    return None


CHROME = _find_chrome()
FPS = 24
DUR = 8.0
N_FRAMES = int(FPS * DUR)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


class ReuseServer(socketserver.TCPServer):
    allow_reuse_address = True


def serve():
    handler = lambda *a, **k: Quiet(*a, directory=str(HERE.parent), **k)
    srv = ReuseServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def open_page(browser, port, day, clip, w, h):
    page = browser.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
    logs = []
    page.on("console", lambda m: logs.append(f"[{m.type}] {m.text}"))
    page.on("pageerror", lambda e: logs.append(f"[pageerror] {e}"))
    page.goto(f"http://127.0.0.1:{port}/studio/film.html?day={day}&clip={clip}&capture=1&w={w}&h={h}", wait_until="load", timeout=60000)
    page.wait_for_function("window.__ready === true", timeout=180000)
    return page, logs


def grab(page, t, path, quality=0.96):
    page.evaluate("t => window.__renderAt(t)", t)
    data_url = page.evaluate("q => window.__grab('image/jpeg', q)", quality)
    path.write_bytes(base64.b64decode(data_url.split(",", 1)[1]))


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else "preview"
    day_arg = sys.argv[2] if len(sys.argv) > 2 else None
    clip_arg = int(sys.argv[3]) if len(sys.argv) > 3 else None

    days = ["2026-12-18", "2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23",
            "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"]
    jobs = [(d, c) for d in days for c in (1, 2, 3)]
    if day_arg:
        jobs = [(d, c) for (d, c) in jobs if d == day_arg and (clip_arg is None or c == clip_arg)]
    # 多进程分片：FILM_JOBS="2026-12-18:1,2026-12-20:2" 只渲染列出的片段
    if os.environ.get("FILM_JOBS"):
        want = {tuple(x.split(":")) for x in os.environ["FILM_JOBS"].split(",") if x}
        jobs = [(d, str(c)) for (d, c) in jobs if (d, str(c)) in want]

    srv = serve()
    port = srv.server_address[1]

    with sync_playwright() as p:
        launch_kw = {} if CHROME is None else {"executable_path": CHROME}
        browser = p.chromium.launch(
            **launch_kw,
            args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
                  "--disable-gpu-sandbox", "--hide-scrollbars", "--disable-dev-shm-usage"],
        )

        if mode == "preview":
            pd = OUT / "preview"; pd.mkdir(parents=True, exist_ok=True)
            W, H = 432, 768
            for day, clip in jobs:
                t0 = time.time()
                try:
                    page, logs = open_page(browser, port, day, clip, W, H)
                except Exception as e:
                    print("OPEN FAIL", day, clip, repr(e)); continue
                for t in [0.0, 4.0, 8.0]:
                    grab(page, t, pd / f"{day}_{clip}_t{t:.0f}.jpg", 0.9)
                print(f"{day} clip{clip} {time.time()-t0:.1f}s", flush=True)
                for l in logs[:5]:
                    if 'error' in l or 'warn' in l:
                        print("   ", l[:300])
                page.close()
            browser.close(); srv.shutdown(); return

        # full render
        total_t0 = time.time()
        for day, clip in jobs:
            day_dir = FILMS / day; day_dir.mkdir(parents=True, exist_ok=True)
            mp4 = day_dir / f"clip{clip}.mp4"
            if mp4.exists() and mp4.stat().st_size > 100000 and "--force" not in sys.argv:
                print("skip existing", mp4.name, flush=True); continue
            fr_dir = OUT / "frames_tmp" / f"{day}_c{clip}"
            if fr_dir.exists():
                shutil.rmtree(fr_dir)
            fr_dir.mkdir(parents=True)
            t0 = time.time()
            try:
                page, logs = open_page(browser, port, day, clip, 720, 1280)
            except Exception as e:
                print("OPEN FAIL", day, clip, repr(e), flush=True); continue
            meta = page.evaluate("() => window.__meta")
            for i in range(N_FRAMES):
                grab(page, i / FPS, fr_dir / f"f{i:04d}.jpg")
                if i % 48 == 0:
                    print(f"  {day} clip{clip} frame {i}/{N_FRAMES} ({time.time()-t0:.0f}s)", flush=True)
            page.close()
            vf = "vignette=angle=PI/6,noise=alls=3:allf=t"
            cmd = ["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", str(fr_dir / "f%04d.jpg"),
                   "-vf", vf, "-c:v", "libx264", "-preset", "medium", "-crf", "19",
                   "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-t", str(DUR), str(mp4)]
            subprocess.run(cmd, check=True)
            (day_dir / f"clip{clip}.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
            shutil.rmtree(fr_dir, ignore_errors=True)
            print(f"DONE {day} clip{clip} in {time.time()-t0:.1f}s -> {mp4.stat().st_size//1024}KB", flush=True)
            errs = [l for l in logs if 'pageerror' in l or 'error' in l]
            if errs:
                print("  errors:", errs[:3], flush=True)

        browser.close()
        srv.shutdown()
        print(f"ALL DONE in {(time.time()-total_t0)/60:.1f} min", flush=True)


if __name__ == "__main__":
    main()
