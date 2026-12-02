#!/usr/bin/env python3
"""apple-touch-icon.png (180×180): the découpe on the site's paper ground, rasterised by QuickLook."""
import pathlib, subprocess, tempfile, sys
root = pathlib.Path(__file__).resolve().parent.parent
svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="720" height="720" viewBox="0 0 240 240"><rect width="240" height="240" fill="#F3F1E8"/>
<g transform="translate(120 120) scale(0.72) translate(-120 -120)"><path fill="#15170F" d="M67.5 224.72C47.73 224.1 33.76 221.9 25.32 212.34C17.1 203.02 15.62 188.22 15.18 169.15C14.99 160.42 15 149.94 15 125.49C15 109.6 14.98 88.1 15.06 78.75C15.25 58.56 16.07 44.35 20.98 34.26C27.17 21.54 39.05 16.98 59.58 15.65C69.42 15 81.55 15 104.41 15C113.53 15 140.88 14.99 150 15.01V137.65L67.5 41.65Z"/><path fill="#3E6B1F" d="M172.5 15.28C192.27 15.9 206.24 18.1 214.68 27.66C222.9 36.98 224.38 51.78 224.82 70.85C225.01 79.58 225 90.06 225 114.51C225 130.4 225.02 151.9 224.94 161.25C224.75 181.44 223.93 195.65 219.02 205.74C212.83 218.46 200.95 223.02 180.42 224.35C170.58 225 158.45 225 135.59 225C126.47 225 99.12 225.01 90 224.99V102.35L172.5 198.35Z"/></g></svg>"""
tmp = pathlib.Path(tempfile.mkdtemp()); src = tmp / "icon.svg"; src.write_text(svg, encoding="utf-8")
# QuickLook draws a small SVG at 60 % in the corner of its thumbnail: render large, then shrink with sips
subprocess.run(["qlmanage", "-t", "-s", "720", "-o", str(tmp), str(src)], check=True, capture_output=True)
out = tmp / "icon.svg.png"
if not out.exists(): sys.exit("QuickLook produced no PNG")
subprocess.run(["sips", "-z", "180", "180", str(out), "--out", str(root / "apple-touch-icon.png")], check=True, capture_output=True); print("apple-touch-icon.png:", (root / "apple-touch-icon.png").stat().st_size, "bytes")
