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
TARGET = ROOT / "static/mail/inbox/inbox.js"
MAP = ROOT / "tools/i18n-map.json"
LANGUAGE = Language(tree_sitter_javascript.language())
PARSER = Parser(LANGUAGE)

SKIP = re.compile(
    r"translate|rotate|rgba\(|url\(|data:|cid:|mailto:|https?:|#/|\.row|\[data-|"
    r"swipe-under|card:|sec\s|from:|move:|busy\$\{|Fwd:",
    re.I,
)


def proxy_opener():
    key = winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Internet Settings")
    enabled, _ = winreg.QueryValueEx(key, "ProxyEnable")
    server, _ = winreg.QueryValueEx(key, "ProxyServer")
    winreg.CloseKey(key)
    return urllib.request.build_opener(urllib.request.ProxyHandler({"http": server, "https": server}))


def translate(text, opener):
    protected = {}
    def protect(match):
        token = f"X{len(protected)}X"
        protected[token] = match.group(0)
        return token
    safe = re.sub(r"\{v\d+\}", protect, text)
    query = urllib.parse.urlencode({"client": "gtx", "sl": "en", "tl": "zh-CN", "dt": "t", "q": safe})
    raw = opener.open("https://translate.googleapis.com/translate_a/single?" + query, timeout=30).read().decode("utf-8")
    data = json.loads(raw)
    result = "".join(part[0] for part in data[0] if part and part[0])
    for token, value in protected.items():
        result = result.replace(token, value)
    return result.strip()


def main():
    source = TARGET.read_bytes()
    tree = PARSER.parse(source)
    mapping = json.loads(MAP.read_text(encoding="utf-8")) if MAP.exists() else {}
    opener = proxy_opener()
    replacements = []
    stack = [tree.root_node]
    candidates = []
    while stack:
        node = stack.pop()
        if node.type == "template_string":
            parent = node.parent
            if parent is None or parent.type != "template_substitution":
                candidates.append(node)
        stack.extend(reversed(node.named_children))

    for node in candidates:
        raw = source[node.start_byte:node.end_byte].decode("utf-8")
        if raw.startswith("`") and raw.endswith("`"):
            content = raw[1:-1]
        else:
            continue
        if "<" in content or ">" in content:
            continue
        substitutions = [
            child for child in node.named_children if child.type == "template_substitution"
        ]
        expressions = []
        for child in substitutions:
            expr = source[child.start_byte:child.end_byte].decode("utf-8")
            if expr.startswith("${") and expr.endswith("}"):
                expr = expr[2:-1]
            expressions.append(expr)
        key = content
        for index, child in enumerate(substitutions):
            full_expr = source[child.start_byte:child.end_byte].decode("utf-8")
            key = key.replace(full_expr, f"{{v{index}}}", 1)
        key = key.replace("`", "")
        if not re.search(r"[A-Za-z]{2}", key) or not re.search(r"\s", key):
            continue
        if not key[:1].isupper() or SKIP.search(key):
            continue
        if "t(" in content or "tr(" in content:
            continue
        if key not in mapping:
            try:
                mapping[key] = translate(key, opener)
                time.sleep(0.03)
            except Exception as error:
                print("translation failed", key[:80], error)
                continue
        vars_part = ""
        if expressions:
            vars_part = ", { " + ", ".join(
                f"v{index}: ({expression})" for index, expression in enumerate(expressions)
            ) + " }"
        replacement = f"t({json.dumps(key, ensure_ascii=False)}{vars_part})"
        replacements.append((node.start_byte, node.end_byte, replacement.encode("utf-8")))

    for start, end, value in sorted(replacements, reverse=True):
        source = source[:start] + value + source[end:]
    TARGET.write_bytes(source)
    MAP.write_text(json.dumps(mapping, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    print(f"translated {len(replacements)} template strings")


if __name__ == "__main__":
    main()
