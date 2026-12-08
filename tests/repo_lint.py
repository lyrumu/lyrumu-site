"""Static repository lint checks replacing redundant prose rules.

Run: python3 -B tests/repo_lint.py
"""

from __future__ import annotations

import ast
import re
import shutil
import subprocess
import sys
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

ALLOWED_NOTE_CATEGORIES = {
    "tutorials",
    "share-resources",
    "engineering-practice",
}
ALLOWED_MUSIC_LINK_LABELS = {"apple", "spotify"}
LEGACY_VERSIONED_NOTE_IMAGES = {
    "Claude网页版稳定使用方法-v2.png",
    "chezmoi-v2.png",
    "flutter-iphone-v2.png",
    "git-guide-v2.png",
    "mediastorm-ai-v2.png",
}
LEGACY_UNREFERENCED_NOTE_IMAGES = {
    "Claude网页版稳定使用方法.png",
    "Flutter项目部署至ios.png",
    "chezmoi.webp",
    "git.webp",
    "影视飓风AI课程总结.png",
}
CSS_MODULE_RE = re.compile(r"^_(\d{2})_[a-z0-9-]+\.css$")
VERSION_SUFFIX_RE = re.compile(r"-v\d+\.[^.]+$")
FORBIDDEN_BODY_PATTERNS = (
    (re.compile(r"!\[\[[^\]]+\]\]"), "unconverted Obsidian embed ![[...]]"),
    (re.compile(r"file://"), "local file:// URI"),
    (re.compile(r"/Users/lyrumu/"), "machine-specific /Users/lyrumu/ path"),
    (re.compile(r"[A-Za-z]:\\\\Notes"), "legacy Windows path"),
)


def strip_css_comments(text: str) -> str:
    return re.sub(r"/\*.*?\*/", "", text, flags=re.S)


def check_css(errors: list[str]) -> None:
    css_dir = ROOT / "assets" / "css"
    for path in sorted(css_dir.glob("*.css")):
        if "@import" in strip_css_comments(path.read_text(encoding="utf-8")):
            errors.append(f"CSS @import is forbidden (not resolved by concat): {path.relative_to(ROOT)}")

    nums: list[int] = []
    for path in sorted(css_dir.glob("_*.css")):
        match = CSS_MODULE_RE.match(path.name)
        if not match:
            errors.append(f"CSS module name must match _NN_name.css: {path.relative_to(ROOT)}")
            continue
        nums.append(int(match.group(1)))

    if len(nums) != len(set(nums)):
        errors.append("Duplicate _NN_ sequence numbers in assets/css/")
    elif nums and nums != list(range(1, len(nums) + 1)):
        errors.append(f"Non-contiguous _NN_ sequence in assets/css/: {nums}")


def check_hugo_toml(errors: list[str]) -> None:
    config = tomllib.loads((ROOT / "hugo.toml").read_text(encoding="utf-8"))
    if config.get("baseURL") != "https://lyrumu.top/":
        errors.append(f"hugo.toml baseURL must stay 'https://lyrumu.top/', got {config.get('baseURL')!r}")
    if config.get("theme") != "blowfish":
        errors.append(f"hugo.toml theme must be 'blowfish', got {config.get('theme')!r}")


def split_front_matter(text: str) -> tuple[str, str] | None:
    if not text.startswith("---"):
        return None
    parts = text.split("---", 2)
    if len(parts) < 3:
        return None
    return parts[1], parts[2]


def parse_simple_yaml_list(raw: str) -> list[str]:
    raw = raw.strip()
    if raw.startswith("[") and raw.endswith("]"):
        inner = raw[1:-1].strip()
        if not inner:
            return []
        return [item.strip().strip("'\"") for item in inner.split(",") if item.strip()]
    return []


def parse_front_matter_kv(fm: str) -> dict[str, object]:
    data: dict[str, object] = {}
    lines = fm.splitlines()
    i = 0
    while i < len(lines):
        line = lines[i]
        stripped = line.strip()
        if not stripped or stripped.startswith("#"):
            i += 1
            continue
        if ":" in line and not line.startswith(" "):
            key, val = line.split(":", 1)
            key = key.strip()
            val_no_comment = val.split("#", 1)[0].strip()
            if val_no_comment == "" and i + 1 < len(lines) and lines[i + 1].lstrip().startswith("- "):
                items: list[str] = []
                i += 1
                while i < len(lines) and lines[i].lstrip().startswith("- "):
                    items.append(lines[i].lstrip()[2:].strip().strip("'\""))
                    i += 1
                data[key] = items
                continue
            if val_no_comment.startswith("["):
                data[key] = parse_simple_yaml_list(val_no_comment)
            else:
                data[key] = val_no_comment.strip("'\"")
        i += 1
    return data


def check_notes(errors: list[str]) -> None:
    notes_dir = ROOT / "content" / "notes"
    for index_file in sorted(notes_dir.glob("*/index.md")):
        rel = index_file.relative_to(ROOT)
        text = index_file.read_text(encoding="utf-8")
        split = split_front_matter(text)
        if not split:
            errors.append(f"Missing YAML front matter: {rel}")
            continue
        fm_raw, body = split
        fm = parse_front_matter_kv(fm_raw)
        for req in ("title", "date", "draft", "description", "categories"):
            if req not in fm:
                errors.append(f"Missing front matter key {req!r}: {rel}")

        is_draft = str(fm.get("draft", "")).lower() == "true"
        cats = fm.get("categories")
        if not is_draft:
            if not isinstance(cats, list) or len(cats) != 1 or cats[0] not in ALLOWED_NOTE_CATEGORIES:
                errors.append(
                    f"Published note must have exactly 1 category in {sorted(ALLOWED_NOTE_CATEGORIES)}: {rel} (got {cats!r})"
                )

        for pattern, desc in FORBIDDEN_BODY_PATTERNS:
            if pattern.search(body):
                errors.append(f"Forbidden {desc} in {rel}")


def check_notes_yaml(errors: list[str]) -> None:
    yaml_path = ROOT / "data" / "notes.yaml"
    notes_dir = ROOT / "content" / "notes"
    img_dir = ROOT / "assets" / "image" / "notes"
    lines = yaml_path.read_text(encoding="utf-8").splitlines()

    seen_slugs: set[str] = set()
    referenced_images: set[str] = set()
    in_items = False
    current_slug: str | None = None

    for line in lines:
        stripped = line.strip()
        if not stripped or stripped.startswith("#"):
            continue
        if stripped == "items:":
            in_items = True
            continue
        if not in_items:
            continue
        if stripped.startswith("- slug:"):
            current_slug = stripped.split(":", 1)[1].strip().strip("'\"")
            if current_slug in seen_slugs:
                errors.append(f"Duplicate slug in data/notes.yaml: {current_slug}")
            seen_slugs.add(current_slug)
            if not (notes_dir / current_slug / "index.md").is_file():
                errors.append(f"data/notes.yaml slug has no content/notes/{current_slug}/index.md")
        elif stripped.startswith("image:") and current_slug is not None:
            img = stripped.split(":", 1)[1].strip().strip("'\"")
            if not img.startswith("image/notes/"):
                errors.append(f"data/notes.yaml image must start with 'image/notes/': {img}")
            else:
                target = ROOT / "assets" / img
                if not target.is_file():
                    errors.append(f"data/notes.yaml image missing on disk: assets/{img}")
                referenced_images.add(target.name)

    if img_dir.is_dir():
        for file in sorted(img_dir.iterdir()):
            if not file.is_file() or file.name.startswith("."):
                continue
            if file.name not in referenced_images and file.name not in LEGACY_UNREFERENCED_NOTE_IMAGES:
                errors.append(f"Unreferenced file in assets/image/notes/: {file.name}")
            if VERSION_SUFFIX_RE.search(file.name) and file.name not in LEGACY_VERSIONED_NOTE_IMAGES:
                errors.append(f"Versioned suffix (-v2/-v3) forbidden on new note card image: {file.name}")


def check_music_yaml(errors: list[str]) -> None:
    music_path = ROOT / "data" / "music.yaml"
    for idx, line in enumerate(music_path.read_text(encoding="utf-8").splitlines(), 1):
        match = re.search(r'label:\s*["\']?([^"\'\s,}]+)', line)
        if match:
            label = match.group(1)
            if label not in ALLOWED_MUSIC_LINK_LABELS:
                errors.append(f"data/music.yaml:{idx} unsupported link label {label!r}; allowed: {sorted(ALLOWED_MUSIC_LINK_LABELS)}")


def strip_js_comments_and_strings(text: str) -> str:
    """Strip JS comments and string literals to avoid false positives in lint regexes."""
    pattern = re.compile(
        r"//[^\n]*"
        r"|/\*.*?\*/"
        r"|'(?:\\.|[^'\\])*'"
        r'|"(?:\\.|[^"\\])*"'
        r"|`(?:\\.|[^`\\])*`",
        flags=re.S,
    )
    return pattern.sub(" ", text)


def check_js(errors: list[str]) -> None:
    js_files = sorted(
        list((ROOT / "assets" / "js").rglob("*.js"))
        + list((ROOT / "tools").rglob("*.mjs"))
    )
    node_bin = shutil.which("node")
    for path in js_files:
        rel = path.relative_to(ROOT)
        if node_bin:
            res = subprocess.run(
                [node_bin, "--check", str(path)],
                capture_output=True,
                text=True,
                check=False,
            )
            if res.returncode != 0:
                errors.append(f"JS syntax error in {rel}: {res.stderr.strip()}")

        raw = path.read_text(encoding="utf-8")
        code = strip_js_comments_and_strings(raw)
        if re.search(r"\bvar\b", code):
            errors.append(f"Forbidden 'var' declaration (use const/let) in {rel}")
        if re.search(r"(?<![=!])==(?!=)|!(?!=)=(?!=)", code):
            errors.append(f"Forbidden loose equality (== or !=) in {rel}")
        if re.search(r"\.innerHTML\s*=", code):
            errors.append(f"Forbidden '.innerHTML =' assignment (use safe DOM APIs) in {rel}")


def check_layouts(errors: list[str]) -> None:
    anchor_re = re.compile(r"<a\b[^>]*target=[\"']_blank[\"'][^>]*>", flags=re.S)
    script_re = re.compile(r"<script\b[^>]*>(.*?)</script>", flags=re.S)
    for path in sorted((ROOT / "layouts").rglob("*.html")):
        rel = path.relative_to(ROOT)
        text = path.read_text(encoding="utf-8")
        for match in anchor_re.finditer(text):
            if "noopener" not in match.group(0):
                errors.append(f"target='_blank' without rel='noopener' in {rel}")
        for match in script_re.finditer(text):
            script_code = strip_js_comments_and_strings(match.group(1))
            if re.search(r"\bvar\b", script_code):
                errors.append(f"Forbidden 'var' in inline <script> in {rel}")


def check_python(errors: list[str]) -> None:
    for path in sorted((ROOT / "tests").glob("*.py")):
        rel = path.relative_to(ROOT)
        try:
            ast.parse(path.read_text(encoding="utf-8"), filename=str(rel))
        except SyntaxError as exc:
            errors.append(f"Python syntax error in {rel}: {exc}")


def check_readonly_dirs(errors: list[str]) -> None:
    try:
        res = subprocess.run(
            ["git", "status", "--porcelain", "--", "themes/blowfish", "Vault"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            check=False,
        )
    except OSError:
        return
    if res.returncode == 0 and res.stdout.strip():
        errors.append(f"Read-only directory modified:\n{res.stdout.strip()}")


def main() -> int:
    errors: list[str] = []
    check_css(errors)
    check_js(errors)
    check_layouts(errors)
    check_python(errors)
    check_hugo_toml(errors)
    check_notes(errors)
    check_notes_yaml(errors)
    check_music_yaml(errors)
    check_readonly_dirs(errors)
    if errors:
        print("FAIL:")
        for err in errors:
            print(f" - {err}")
        return 1
    print("PASS: repo_lint checks passed (CSS, JS, layouts, Python, hugo.toml, notes, music.yaml, read-only guards).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
