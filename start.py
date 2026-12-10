"""Start the Support Desk backend and frontend development servers."""

import os
import shutil
import subprocess
import sys
import time
from pathlib import Path


ROOT = Path(__file__).resolve().parent
BACKEND_DIR = ROOT / "backend"
FRONTEND_DIR = ROOT / "frontend"


def get_python_executable() -> str:
    """Prefer a project virtual environment, falling back to this Python."""
    executable_name = "python.exe" if os.name == "nt" else "bin/python"
    for environment in (ROOT / ".venv", BACKEND_DIR / ".venv"):
        executable = environment / executable_name
        if executable.is_file():
            return str(executable)
    return sys.executable


def stop_processes(processes: list[subprocess.Popen[bytes]]) -> None:
    for process in processes:
        if process.poll() is None:
            process.terminate()

    for process in processes:
        if process.poll() is None:
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait()


def main() -> int:
    if not shutil.which("npm"):
        print("npm was not found. Install Node.js and npm, then try again.", file=sys.stderr)
        return 1

    processes: list[subprocess.Popen[bytes]] = []
    commands = [
        (
            "Backend",
            [
                get_python_executable(),
                "-m",
                "uvicorn",
                "app.main:app",
                "--reload",
                "--host",
                "127.0.0.1",
                "--port",
                "8000",
            ],
            BACKEND_DIR,
        ),
        (
            "Notification Worker",
            [
                get_python_executable(),
                "-m",
                "app.workers.notification_worker",
            ],
            BACKEND_DIR,
        ),
        ("Frontend", ["npm", "run", "dev"], FRONTEND_DIR),
    ]

    try:
        for name, command, working_directory in commands:
            print(f"Starting {name.lower()} server...")
            processes.append(
                subprocess.Popen(
                    command,
                    cwd=working_directory,
                    shell=os.name == "nt" and name == "Frontend",
                )
            )

        print("Frontend: http://localhost:5173")
        print("Backend:  http://localhost:8000/docs")
        print("Press Ctrl+C to stop both servers.")

        while True:
            for (name, _, _), process in zip(commands, processes):
                exit_code = process.poll()
                if exit_code is not None:
                    print(f"{name} server exited with code {exit_code}.", file=sys.stderr)
                    return exit_code or 1
            time.sleep(0.5)
    except KeyboardInterrupt:
        print("\nStopping servers...")
        return 0
    finally:
        stop_processes(processes)


if __name__ == "__main__":
    raise SystemExit(main())
