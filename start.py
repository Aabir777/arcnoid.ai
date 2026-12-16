import os
from pathlib import Path

import uvicorn


def main() -> None:
    # Maritime injects PORT at runtime. Never hardcode the guest port.
    port = int(os.environ.get("PORT", "8080"))

    # Maritime's persistent volume is the only durable writable location.
    data_dir = Path("/data")
    data_dir.mkdir(parents=True, exist_ok=True)
    os.environ.setdefault("DATABASE_PATH", str(data_dir / "arcnoids.db"))

    # Some minimal guest images do not include localhost in /etc/hosts.
    hosts = Path("/etc/hosts")
    try:
        current = hosts.read_text(encoding="utf-8")
        if "localhost" not in current:
            hosts.write_text(current.rstrip() + "\n127.0.0.1 localhost\n", encoding="utf-8")
    except OSError:
        pass

    uvicorn.run("app.main:app", host="0.0.0.0", port=port)


if __name__ == "__main__":
    main()
