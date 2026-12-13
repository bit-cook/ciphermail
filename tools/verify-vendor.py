#!/usr/bin/env python3
import hashlib
import pathlib
import shutil
import subprocess
import tarfile
import tempfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
VENDOR = ROOT / "static/mail/shared/vendor"
PACKAGES = [
    ("openpgp@6.3.3", "openpgp", "openpgp.min.js", "package/dist/openpgp.min.mjs", True),
    ("dompurify@3.4.18", "dompurify", "purify-3.4.18.es.js", "package/dist/purify.es.mjs", True),
    ("hash-wasm@4.13.0", "hash-wasm", "argon2.umd.min.js", "package/dist/argon2.umd.min.js", False),
]


def digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def main() -> None:
    failed = False
    with tempfile.TemporaryDirectory(prefix="ciphermail-vendor-") as tmp:
        tmp_path = pathlib.Path(tmp)
        for package, directory, local_name, member_name, strip_last in PACKAGES:
            npm = shutil.which("npm") or shutil.which("npm.cmd")
            if not npm:
                raise RuntimeError("npm was not found")
            subprocess.run(
                [npm, "pack", "--silent", package],
                cwd=tmp_path,
                check=True,
                stdout=subprocess.DEVNULL,
                shell=str(npm).lower().endswith(".cmd"),
            )
            archive = next(tmp_path.glob("*.tgz"))
            with tarfile.open(archive, "r:gz") as bundle:
                data = bundle.extractfile(member_name).read()
            archive.unlink()
            if strip_last:
                data = b"".join(data.splitlines(keepends=True)[:-1])
            local = digest((VENDOR / local_name).read_bytes())
            upstream = digest(data)
            if local == upstream:
                print(f"ok         {local_name}  {local}")
            else:
                print(f"DIFFERENT  {local_name}  here {local}  upstream {upstream}")
                failed = True
    raise SystemExit(1 if failed else 0)


if __name__ == "__main__":
    main()
