#!/usr/bin/env python3
import json
import pathlib
import re

from tree_sitter import Language, Parser
import tree_sitter_javascript

ROOT = pathlib.Path(__file__).resolve().parents[1]
EXTRA = json.loads((ROOT / "tools/i18n-extra.json").read_text(encoding="utf-8"))
LANGUAGE = Language(tree_sitter_javascript.language())
PARSER = Parser(LANGUAGE)
TEXT_NODE = re.compile(r">([^<>{}\n]+)<")
ATTR = re.compile(r"\b(placeholder|aria-label|title|alt)=\"([^\"]+)\"")
CODE_VALUES = {
    "new", "left", "right", "light", "dark", "read", "star", "move", "ignored", "moved",
    "and", "or", "then", "Click", "Tap", "Choose", "New", "Ignored", "Marked moved",
    "left", "Use it", "Forward", "Reply", "Reply all",
}


def quote(value: str) -> str:
    return json.dumps(value, ensure_ascii=False)


def unquote(raw: str) -> str:
    return (
        raw[1:-1]
        .replace("\\'", "'")
        .replace('\\"', '"')
        .replace("\\n", "\n")
        .replace("\\r", "\r")
        .replace("\\t", "\t")
        .replace("\\\\", "\\")
    )


def text_of(source: bytes, node) -> str:
    return source[node.start_byte:node.end_byte].decode("utf-8")


def skip_string(source: bytes, node) -> bool:
    parent = node.parent
    if parent is None:
        return True
    if parent.type == "call_expression":
        function = parent.child_by_field_name("function")
        if function and text_of(source, function) in {"tr", "t"}:
            return True
        args = parent.child_by_field_name("arguments")
        if args and args.named_children:
            first = args.named_children[0]
            callee = text_of(source, function) if function else ""
            if first == node and callee in {
                "setAttribute", "addEventListener", "removeEventListener", "dispatchEvent",
                "classList", "dataset", "remember", "recall",
            }:
                return True
    if parent.type in {"pair", "member_expression", "import_statement", "export_statement"}:
        key = parent.child_by_field_name("key") or parent.child_by_field_name("property")
        if key == node:
            return True
    return False


def transform_html_string(source: bytes, node):
    raw = text_of(source, node)
    content = raw[1:-1].replace("${", "\\${").replace("`", "\\`")

    def text_repl(match: re.Match):
        value = match.group(1).strip()
        return f">${{tr({quote(value)})}}<" if value in EXTRA else match.group(0)

    def attr_repl(match: re.Match):
        name, value = match.group(1), match.group(2)
        return f'{name}="${{tr({quote(value)})}}"' if value in EXTRA else match.group(0)

    new_content = TEXT_NODE.sub(text_repl, content)
    new_content = ATTR.sub(attr_repl, new_content)
    if new_content == content:
        return None
    return ("`" + new_content + "`").encode("utf-8")


def transform_template(source: bytes, node):
    replacements = []
    patterns = []
    for key in sorted(EXTRA, key=len, reverse=True):
        if not key or key in CODE_VALUES:
            continue
        escaped = re.escape(key)
        if key[0].isalnum():
            escaped = r"(?<!\w)" + escaped
        if key[-1].isalnum():
            escaped = escaped + r"(?!\w)"
        patterns.append((re.compile(escaped), key))

    for fragment in node.named_children:
        if fragment.type != "string_fragment":
            continue
        segment = text_of(source, fragment)
        new_segment = segment
        for pattern, key in patterns:
            new_segment = pattern.sub(lambda _m, k=key: f"${{tr({quote(k)})}}", new_segment)
        if new_segment != segment:
            replacements.append((fragment.start_byte, fragment.end_byte, new_segment.encode("utf-8")))
    return replacements


def transform(path: pathlib.Path) -> None:
    source = path.read_bytes()
    tree = PARSER.parse(source)
    replacements = []
    stack = [tree.root_node]
    while stack:
        node = stack.pop()
        if node.type == "string":
            raw = text_of(source, node)
            value = unquote(raw)
            html_value = transform_html_string(source, node)
            if html_value is not None:
                replacements.append((node.start_byte, node.end_byte, html_value))
            elif value in EXTRA and value not in CODE_VALUES and not skip_string(source, node):
                replacements.append((node.start_byte, node.end_byte, f"tr({quote(value)})".encode("utf-8")))
        elif node.type == "template_string":
            replacements.extend(transform_template(source, node))
        stack.extend(reversed(node.named_children))
    for start, end, value in sorted(replacements, reverse=True):
        source = source[:start] + value + source[end:]
    path.write_bytes(source)
    print(f"{path.name}: {len(replacements)} replacements")


def main() -> None:
    for rel in [
        "static/mail/inbox/inbox.js",
        "static/mail/signup/auth.js",
        "static/mail/locked/locked.js",
        "static/mail/shared/ui.js",
        "static/mail/shared/api.js",
    ]:
        transform(ROOT / rel)


if __name__ == "__main__":
    main()
