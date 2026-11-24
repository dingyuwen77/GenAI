"""从本项目的前端源码构建可本地演示的版本。"""

from pathlib import Path
import os
import shutil
import subprocess
import sys


FRONTEND = Path(__file__).resolve().parent / "frontend"


def main() -> int:
    npm = shutil.which("npm.cmd" if os.name == "nt" else "npm")
    if not npm:
        print("构建前端需要安装 Node.js 与 npm。请查看 README.md。", file=sys.stderr)
        return 1
    try:
        if not (FRONTEND / "node_modules").is_dir():
            subprocess.run([npm, "ci"], cwd=FRONTEND, check=True)
        subprocess.run([npm, "run", "build"], cwd=FRONTEND, check=True)
    except (OSError, subprocess.CalledProcessError) as error:
        print(f"前端构建失败：{error}", file=sys.stderr)
        return 1
    print("前端已构建到 frontend/dist。运行 py Run_Local.py 打开工作台。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
