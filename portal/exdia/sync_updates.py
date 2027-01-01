#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ExDia 更新履歴データ (updates-data.js) から静的 HTML 側のフォールバック・メタ情報・
キャッシュバスターを一括同期するメンテナンス用スクリプト。

使い方:
  python portal/exdia/sync_updates.py
  python portal/exdia/sync_updates.py --cache-version 20261129b
  python portal/exdia/sync_updates.py --sync-staging

※ updates-data.js の配列先頭に最新リリースオブジェクトを追加した後に実行すると、
   以下が自動で書き換わります（JS無効環境・SNS OGPクローラー・ポータルトップ対応）。
   1. portal/exdia/index.html の <meta name="description"> / <meta property="og:description">
   2. portal/exdia/index.html の上部バージョンバー静的フォールバック
   3. portal/exdia/index.html の #updates 最新1件静的フォールバック
   4. portal/exdia/index.html の #requirements バージョン表記およびキャッシュバスター (?v=...)
   5. portal/index.html の ExDia カード内バージョン表記
"""

from __future__ import annotations

import argparse
import html
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
PORTAL_DIR = BASE_DIR.parent
ROOT_DIR = PORTAL_DIR.parent
UPDATES_DATA_PATH = BASE_DIR / "updates-data.js"
EXDIA_HTML_PATH = BASE_DIR / "index.html"
PORTAL_HTML_PATH = PORTAL_DIR / "index.html"
STAGING_REPO_DIR = ROOT_DIR / "_deploy_staging" / "moka-railway-main"
STAGING_PORTAL_DIR = STAGING_REPO_DIR / "portal"
GUIDE_SLUGS = (
    "box-diagram",
    "oudia-migration",
    "driver-staff",
    "station-timetable",
    "run-curve",
    "a-train-diagram",
    "station-board",
)
DOC_SLUGS = (
    "getting-started",
    "diagram-timetable",
    "operations-box",
    "yard-tid-runcurve",
    "staff-export",
    "workbook-files",
    "csv-oudia",
    "track-canvas-tid",
    "through-outer-depot",
    "tracks-conflicts-direct-edit",
    "speed-input-box-multiwindow",
    "editions-addons-faq",
)
LEGACY_REDIRECT_SLUGS = (
    "box-diagram",
    "oudia-migration",
    "driver-staff",
    "station-timetable-runcurve",
)

BADGE_CLASS_MAP = {
    "common": "update-badge--all",
    "fix": "update-badge--fix",
    "pro": "update-badge--pro",
    "ultra": "update-badge--ultra",
}


def load_updates_via_node(js_path: Path) -> list[dict]:
    """Node.js の vm を使って updates-data.js から EXDIA_UPDATES 配列を JSON として読み出す。"""
    node_script = (
        "const fs = require('fs');"
        "const vm = require('vm');"
        "const code = fs.readFileSync(process.argv[1], 'utf8');"
        "const sandbox = { window: {}, globalThis: {} };"
        "sandbox.globalThis = sandbox.window;"
        "vm.runInNewContext(code, sandbox);"
        "process.stdout.write(JSON.stringify(sandbox.window.EXDIA_UPDATES || []));"
    )
    proc = subprocess.run(
        ["node", "-e", node_script, str(js_path)],
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    data = json.loads(proc.stdout)
    if not isinstance(data, list) or not data:
        raise ValueError("EXDIA_UPDATES is empty or invalid.")
    return data


def format_inline_code(text: str) -> str:
    """`code` 表記を HTML エスケープしつつ <code>code</code> へ変換する。"""
    parts = re.split(r"`([^`]+)`", text)
    rendered: list[str] = []
    for idx, part in enumerate(parts):
        escaped = html.escape(part, quote=False)
        if idx % 2 == 1:
            rendered.append(f"<code>{escaped}</code>")
        else:
            rendered.append(escaped)
    return "".join(rendered)


def build_version_bar_inner(latest: dict) -> str:
    desktop_v = html.escape(latest.get("desktopVersion", ""))
    web_v = html.escape(latest.get("webVersion", ""))
    date_str = html.escape(latest.get("date", ""))
    return (
        f'              <span class="tabular u-keep">Desktop {desktop_v} / Web {web_v}</span>'
        f'<span class="tabular u-keep">（最終更新 {date_str}）</span>'
        '<a class="u-keep" href="#updates">更新履歴を見る</a>'
    )


def build_latest_update_fallback(latest: dict) -> str:
    entry_id = html.escape(latest.get("id", "latest-update"))
    desktop_v = html.escape(latest.get("desktopVersion", ""))
    web_v = html.escape(latest.get("webVersion", ""))
    date_str = html.escape(latest.get("date", ""))
    dt_attr = html.escape(latest.get("datetimeAttr", latest.get("date", "")))
    lead_html = format_inline_code(latest.get("lead", ""))
    ver_lines = []
    if desktop_v:
        ver_lines.append(f'<span class="update-version-line">Desktop {desktop_v}</span>')
    if web_v:
        ver_lines.append(f'<span class="update-version-line">Web {web_v}</span>')
    title_inner = "".join(ver_lines) if ver_lines else html.escape(latest.get("title", ""))
    return (
        f'          <article class="update-entry" id="{entry_id}">\n'
        '            <div class="update-aside">\n'
        '              <div class="update-meta">\n'
        f'                <time datetime="{dt_attr}">{date_str}</time>\n'
        '                <span class="update-latest-badge">最新</span>\n'
        '              </div>\n'
        f'              <h3 class="update-title">{title_inner}</h3>\n'
        '            </div>\n'
        '            <div class="update-body">\n'
        f'              <p class="update-summary">{lead_html}</p>\n'
        '            </div>\n'
        '          </article>'
    )


def build_spec_version_html(latest: dict) -> str:
    desktop_v = html.escape(latest.get("desktopVersion", ""))
    web_v = html.escape(latest.get("webVersion", ""))
    date_str = html.escape(latest.get("date", ""))
    return (
        f"                無料 Web 版：<strong>{web_v}</strong>（公開中）／ "
        f"Windows デスクトップ版（Plus / Pro / Ultra）：<strong>{desktop_v}</strong>"
        f"（最終更新 {date_str}・BOOTH 1ページ内バリエーション出品）"
    )


def build_portal_version_html(latest: dict) -> str:
    desktop_v = html.escape(latest.get("desktopVersion", ""))
    web_v = html.escape(latest.get("webVersion", ""))
    return (
        f"無料Web版（{web_v}）に加え、完全オフライン・買い切り型のWindowsデスクトップ版（{desktop_v}・Plus / Pro / Ultra）"
    )


def replace_marker_block(text: str, start_marker: str, end_marker: str, new_body: str, indent: str = "") -> str:
    pattern = re.compile(
        rf"({re.escape(start_marker)}\r?\n).*?(\r?\n[ \t]*{re.escape(end_marker)})",
        re.DOTALL,
    )
    if not pattern.search(text):
        raise ValueError(f"Markers not found: {start_marker} .. {end_marker}")
    return pattern.sub(lambda m: f"{m.group(1)}{new_body}{m.group(2)}", text, count=1)


def sync_exdia_html(latest: dict, cache_version: str | None) -> bool:
    raw = EXDIA_HTML_PATH.read_text(encoding="utf-8")
    updated = raw
    desktop_v = latest["desktopVersion"]
    web_v = latest["webVersion"]

    updated = re.sub(
        r'(<meta\s+name="description"\s+content="[^"]*無料Web版（)v[\d.]+([^"]*Windows版（)v[\d.]+([^"]*")',
        rf"\g<1>{web_v}\g<2>{desktop_v}\g<3>",
        updated,
        count=1,
    )
    updated = re.sub(
        r'(<meta\s+property="og:description"\s+content="[^"]*無料Web版（)v[\d.]+([^"]*Windows版（)v[\d.]+([^"]*")',
        rf"\g<1>{web_v}\g<2>{desktop_v}\g<3>",
        updated,
        count=1,
    )
    updated = re.sub(
        r'("softwareVersion"\s*:\s*")[\d.]+(")',
        rf'\g<1>{desktop_v.lstrip("v")}\g<2>',
        updated,
        count=1,
    )

    updated = replace_marker_block(
        updated,
        "<!-- EXDIA:VERSION_BAR_START -->",
        "<!-- EXDIA:VERSION_BAR_END -->",
        build_version_bar_inner(latest),
    )
    updated = replace_marker_block(
        updated,
        "<!-- EXDIA:UPDATES_FALLBACK_START -->",
        "<!-- EXDIA:UPDATES_FALLBACK_END -->",
        build_latest_update_fallback(latest),
    )
    updated = replace_marker_block(
        updated,
        "<!-- EXDIA:SPEC_VERSION_START -->",
        "<!-- EXDIA:SPEC_VERSION_END -->",
        build_spec_version_html(latest),
    )

    if cache_version:
        for asset in ("tokens.css", "base.css", "nav.js", "analytics.js", "updates-data.js", "exdia.js"):
            updated = re.sub(
                rf"({re.escape(asset)}\?v=)[^\"']+",
                rf"\g<1>{cache_version}",
                updated,
            )

    if updated != raw:
        EXDIA_HTML_PATH.write_text(updated, encoding="utf-8", newline="\n")
        changed = True
    else:
        changed = False

    if cache_version:
        subpage_targets = [
            PORTAL_DIR / "index.html",
            PORTAL_DIR / "terms" / "index.html",
            PORTAL_DIR / "contact" / "index.html",
            BASE_DIR / "pricing" / "index.html",
            BASE_DIR / "updates" / "index.html",
            BASE_DIR / "addons" / "index.html",
            BASE_DIR / "news" / "index.html",
            BASE_DIR / "guides" / "index.html",
            *(BASE_DIR / "guides" / slug / "index.html" for slug in GUIDE_SLUGS),
            BASE_DIR / "docs" / "index.html",
            *(BASE_DIR / "docs" / slug / "index.html" for slug in DOC_SLUGS),
        ]
        news_dir = BASE_DIR / "news"
        if news_dir.is_dir():
            for child in sorted(news_dir.iterdir()):
                if child.is_dir() and (child / "index.html").is_file():
                    subpage_targets.append(child / "index.html")
        for sub_path in subpage_targets:
            if not sub_path.exists():
                continue
            sub_raw = sub_path.read_text(encoding="utf-8")
            sub_updated = sub_raw
            for asset in ("tokens.css", "base.css", "nav.js", "analytics.js", "docs.js", "updates-data.js", "exdia.js"):
                sub_updated = re.sub(
                    rf"({re.escape(asset)}\?v=)[^\"']+",
                    rf"\g<1>{cache_version}",
                    sub_updated,
                )
            if sub_updated != sub_raw:
                sub_path.write_text(sub_updated, encoding="utf-8", newline="\n")
                changed = True

    return changed


def sync_portal_html(latest: dict) -> bool:
    raw = PORTAL_HTML_PATH.read_text(encoding="utf-8")
    pattern = re.compile(
        rf"({re.escape('<!-- EXDIA:PORTAL_VERSION_START -->')}).*?({re.escape('<!-- EXDIA:PORTAL_VERSION_END -->')})",
        re.DOTALL,
    )
    if not pattern.search(raw):
        # トップページに細かいバージョン番号を掲載しない仕様のため安全にスキップ
        return False
    body = build_portal_version_html(latest)
    updated = pattern.sub(lambda m: f"{m.group(1)}{body}{m.group(2)}", raw, count=1)
    if updated != raw:
        PORTAL_HTML_PATH.write_text(updated, encoding="utf-8", newline="\n")
        return True
    return False


def sync_staging_files() -> list[Path]:
    copied: list[Path] = []
    if not STAGING_PORTAL_DIR.exists():
        raise FileNotFoundError(f"Staging directory not found: {STAGING_PORTAL_DIR}")

    rel_targets = [
        Path("index.html"),
        Path("portal.css"),
        Path("portal.js"),
        Path("shared") / "tokens.css",
        Path("shared") / "base.css",
        Path("shared") / "nav.js",
        Path("shared") / "analytics.js",
        Path("terms") / "index.html",
        Path("contact") / "index.html",
        Path("sitemap.xml"),
        Path("robots.txt"),
        Path("exdia") / "index.html",
        Path("exdia") / "pricing" / "index.html",
        Path("exdia") / "exdia.css",
        Path("exdia") / "exdia.js",
        Path("exdia") / "guide.css",
        Path("exdia") / "guide.js",
        Path("exdia") / "docs.css",
        Path("exdia") / "docs.js",
        Path("exdia") / "updates-data.js",
        Path("exdia") / "desktop-update-manifest.json",
        Path("exdia") / "sync_updates.py",
        Path("exdia") / "updates" / "index.html",
        Path("exdia") / "addons" / "index.html",
        Path("exdia") / "news" / "index.html",
        Path("exdia") / "releases" / "index.html",
        Path("exdia") / "guides" / "index.html",
        *(Path("exdia") / "guides" / slug / "index.html" for slug in GUIDE_SLUGS),
        Path("exdia") / "guides" / "station-board" / "manual.css",
        Path("exdia") / "docs" / "index.html",
        *(Path("exdia") / "docs" / slug / "index.html" for slug in DOC_SLUGS),
        *(Path("exdia") / slug / "index.html" for slug in LEGACY_REDIRECT_SLUGS),
    ]
    news_dir = PORTAL_DIR / "exdia" / "news"
    if news_dir.is_dir():
        for child in sorted(news_dir.iterdir()):
            if child.is_dir():
                for f in sorted(child.iterdir()):
                    if f.is_file() and f.suffix.lower() in {".html", ".pdf", ".png", ".webp"}:
                        rel_targets.append(f.relative_to(PORTAL_DIR))
    patches_dir = PORTAL_DIR / "exdia" / "patches"
    if patches_dir.is_dir():
        for patch_file in sorted(patches_dir.glob("*.expatch")):
            rel_targets.append(Path("exdia") / "patches" / patch_file.name)
    releases_dir = PORTAL_DIR / "exdia" / "releases"
    if releases_dir.is_dir():
        for release_file in sorted(releases_dir.iterdir()):
            if release_file.is_file() and release_file.suffix.lower() in {".pdf", ".png"}:
                rel_targets.append(Path("exdia") / "releases" / release_file.name)
    assets_dir = PORTAL_DIR / "exdia" / "assets"
    if assets_dir.is_dir():
        allowed_asset_exts = {".webp", ".png", ".svg", ".jpg", ".jpeg", ".ico", ".mp4", ".pdf"}
        for asset_file in sorted(assets_dir.rglob("*")):
            if asset_file.is_file() and asset_file.suffix.lower() in allowed_asset_exts:
                rel_targets.append(asset_file.relative_to(PORTAL_DIR))
    top_assets_dir = PORTAL_DIR / "assets"
    if top_assets_dir.is_dir():
        allowed_top_exts = {".webp", ".png", ".svg", ".jpg", ".jpeg"}
        for asset_file in sorted(top_assets_dir.rglob("*")):
            if asset_file.is_file() and asset_file.suffix.lower() in allowed_top_exts:
                rel_targets.append(asset_file.relative_to(PORTAL_DIR))
    for rel in rel_targets:
        src = PORTAL_DIR / rel
        if not src.exists():
            continue
        dst = STAGING_PORTAL_DIR / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)
        copied.append(dst)

    # GitHub Actions deploy.yml copies root sitemap.xml / robots.txt after portal/*
    for root_file in ("sitemap.xml", "robots.txt"):
        src = PORTAL_DIR / root_file
        if src.exists():
            dst = STAGING_REPO_DIR / root_file
            shutil.copy2(src, dst)
            copied.append(dst)

    return copied


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync ExDia version & update fallback HTML from updates-data.js")
    parser.add_argument(
        "--cache-version",
        help="Optional cache buster token for exdia.css / updates-data.js / exdia.js (e.g. 20261129b)",
    )
    parser.add_argument(
        "--sync-staging",
        action="store_true",
        help="Copy updated portal files into _deploy_staging/moka-railway-main/portal (no git commit/push)",
    )
    args = parser.parse_args()

    updates = load_updates_via_node(UPDATES_DATA_PATH)
    latest = updates[0]
    cache_ver = args.cache_version
    if not cache_ver and latest.get("datetimeAttr"):
        compact_date = re.sub(r"[^0-9]", "", str(latest["datetimeAttr"]))[:8]
        if len(compact_date) == 8:
            cache_ver = f"{compact_date}a"

    exdia_changed = sync_exdia_html(latest, cache_ver)
    portal_changed = sync_portal_html(latest)

    print(f"[sync_updates] Latest: {latest.get('title')} ({latest.get('date')})")
    print(f"[sync_updates] portal/exdia/index.html: {'updated' if exdia_changed else 'unchanged'}")
    print(f"[sync_updates] portal/index.html: {'updated' if portal_changed else 'unchanged'}")

    if args.sync_staging:
        copied = sync_staging_files()
        print(f"[sync_updates] Synced {len(copied)} files to {STAGING_PORTAL_DIR}")

    return 0


if __name__ == "__main__":
    sys.exit(main())
