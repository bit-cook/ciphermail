#!/usr/bin/env python3
import json
import pathlib
import re
import time
import urllib.parse
import urllib.request
import winreg

from tree_sitter import Language, Parser
import tree_sitter_javascript

ROOT = pathlib.Path(__file__).resolve().parents[1]
MAP = ROOT / "tools/i18n-map.json"
LANGUAGE = Language(tree_sitter_javascript.language())
PARSER = Parser(LANGUAGE)


def opener():
    key = winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Internet Settings")
    enabled, _ = winreg.QueryValueEx(key, "ProxyEnable")
    server, _ = winreg.QueryValueEx(key, "ProxyServer")
    winreg.CloseKey(key)
    return urllib.request.build_opener(urllib.request.ProxyHandler({"http": server, "https": server}))


def translate(text, client):
    protected = {}
    def protect(value):
        token = f"X{len(protected)}X"
        protected[token] = value.group(0)
        return token
    safe = re.sub(r"\{\{[^}]+\}\}|\{[A-Za-z_]\w*\}|<[^>]+>", protect, text)
    query = urllib.parse.urlencode({"client": "gtx", "sl": "en", "tl": "zh-CN", "dt": "t", "q": safe})
    raw = client.open("https://translate.googleapis.com/translate_a/single?" + query, timeout=30).read().decode("utf-8")
    data = json.loads(raw)
    result = "".join(part[0] for part in data[0] if part and part[0])
    for token, value in protected.items():
        result = result.replace(token, value)
    return result.strip()


def collect_keys():
    keys = set()
    for path in (ROOT / "static/mail").rglob("*.js"):
        if "vendor" in path.parts:
            continue
        source = path.read_bytes()
        tree = PARSER.parse(source)
        stack = [tree.root_node]
        while stack:
            node = stack.pop()
            if node.type == "call_expression":
                function = node.child_by_field_name("function")
                if function and source[function.start_byte:function.end_byte] == b"tr":
                    args = node.child_by_field_name("arguments")
                    if args and args.named_child_count:
                        arg = args.named_children[0]
                        if arg.type == "string":
                            raw = source[arg.start_byte:arg.end_byte].decode("utf-8")[1:-1]
                            keys.add(raw.replace("\\'", "'").replace('\\"', '"').replace("\\n", "\n").replace("\\r", "\r").replace("\\t", "\t").replace("\\\\", "\\"))
            stack.extend(reversed(node.named_children))
    for path in (ROOT / "templates/mail").glob("*.html"):
        text = path.read_text(encoding="utf-8")
        for match in re.finditer(r'data-i18n="([^"]+)"', text):
            keys.add(match.group(1))
        for match in re.finditer(r'data-i18n-attr="([^"]+)"', text):
            for part in match.group(1).split(";"):
                if ":" in part:
                    keys.add(part.split(":", 1)[1].strip())
    return keys


def main():
    mapping = json.loads(MAP.read_text(encoding="utf-8")) if MAP.exists() else {}
    missing = sorted(key for key in collect_keys() if key not in mapping)
    print("missing", len(missing))
    client = opener()
    for index, key in enumerate(missing, 1):
        try:
            mapping[key] = translate(key, client)
        except Exception as error:
            print("failed", repr(key), error)
        if index % 20 == 0:
            print("done", index)
        time.sleep(0.03)
    MAP.write_text(json.dumps(mapping, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    print("saved", len(mapping))


if __name__ == "__main__":
    main()
