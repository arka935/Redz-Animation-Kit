from pathlib import Path
import zipfile

root = Path(__file__).resolve().parents[3]
source = root / "skills" / "redz-animation-kit"
out = root / "dist" / "redz-animation-kit-claude-skill.zip"
out.parent.mkdir(parents=True, exist_ok=True)

with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    z.write(source / "SKILL.md", "redz-animation-kit/SKILL.md")
    refs = source / "references"
    if refs.exists():
        for f in refs.rglob("*.md"):
            z.write(f, "redz-animation-kit/references/" + f.relative_to(refs).as_posix())
    readme = source / "README.md"
    if readme.exists():
        z.write(readme, "redz-animation-kit/README.md")

print(f"Claude Skill ZIP: {out}")
print(f"Bytes: {out.stat().st_size}")
