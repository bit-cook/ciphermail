#!/usr/bin/env python3
import json
import pathlib
import re

from tree_sitter import Language, Parser
import tree_sitter_javascript

ROOT = pathlib.Path(__file__).resolve().parents[1]
KEYS = json.loads((ROOT / "tools/i18n-keys.json").read_text(encoding="utf-8"))
JS_LANGUAGE = Language(tree_sitter_javascript.language())
PARSER = Parser(JS_LANGUAGE)

CODE_VALUES = {
    "Free", "Polar", "privacy+", "foldoy+", "Early supporter", "Plus", "Pro",
    "inbox", "drafts", "sent", "starred", "archive", "junk", "trash", "all",
    "snoozed", "scheduled", "screener", "aliases", "settings", "account",
    "mail", "appearance", "security", "privacy", "plan", "addresses", "domains",
    "apps", "pgp", "import", "export", "install", "switch", "free", "plus",
    "polar", "early", "name", "random", "yourname", "selected", "disabled",
    "same-origin", "noopener noreferrer", "noopener", "noreferrer", "ltr", "rtl",
    "light", "dark", "system", "left", "right", "full", "min", "max", "none",
}
LOWER_UI = {
    "a month", "optional", "unlimited aliases", "an address or @domain",
    "yourname", "name", "random", "or more", "and", "off", "on", "now",
}
TEXT_NODE = re.compile(r">([^<>{}\n]+)<")
ATTR = re.compile(r"\b(placeholder|aria-label|title|alt)=\"([^\"]+)\"")


def safe_key(value: str) -> bool:
    if value not in KEYS or value in CODE_VALUES:
        return False
    if value in LOWER_UI:
        return True
    return bool(value and value[0].isalpha() and value[0].isupper())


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


def call_info(node):
    parent = node.parent
    while parent is not None and parent.type not in {
        "call_expression", "assignment_expression", "variable_declarator", "pair"
    }:
        parent = parent.parent
    return parent


def is_ui_string(source: bytes, node) -> bool:
    ancestor = node.parent
    while ancestor is not None:
        if ancestor.type == "template_substitution":
            template = ancestor.parent
            if template is not None and template.type == "template_string":
                raw = text_of(source, template)
                if "<" in raw and ">" in raw:
                    return True
        if ancestor.type in {"call_expression", "assignment_expression", "variable_declarator", "pair"}:
            break
        ancestor = ancestor.parent
    parent = call_info(node)
    if parent is None:
        return False
    if parent.type == "assignment_expression":
        left = parent.child_by_field_name("left")
        right = parent.child_by_field_name("right")
        if left is None or right is None:
            return False
        if not (right.start_byte <= node.start_byte and node.end_byte <= right.end_byte):
            return False
        return text_of(source, left).endswith((".textContent", ".innerHTML", ".placeholder", ".title"))
    if parent.type != "call_expression":
        return False
    function = parent.child_by_field_name("function")
    arguments = parent.child_by_field_name("arguments")
    if function is None or arguments is None:
        return False
    callee = text_of(source, function)
    if callee in {"t", "tr"}:
        return False
    args = [child for child in arguments.named_children if child.type not in {"comment"}]
    try:
        index = next(i for i, child in enumerate(args) if child.start_byte <= node.start_byte and node.end_byte <= child.end_byte)
    except StopIteration:
        return False
    if callee in {"toast", "confirm", "alert", "copy", "say"}:
        return True
    if callee == "setAttribute" and index == 1:
        return True
    if callee == "btn" and index == 1:
        return True
    if callee == "group" and index == 1:
        return True
    if callee == "row" and index == 0:
        return True
    return False


def transform_template(source: bytes, node):
    start = node.start_byte
    end = node.end_byte
    raw_bytes = source[start:end]
    raw = raw_bytes.decode("utf-8")

    def byte_to_char(position: int) -> int:
        return len(raw_bytes[:position].decode("utf-8"))

    substitutions = [
        (byte_to_char(child.start_byte - start), byte_to_char(child.end_byte - start))
        for child in node.named_children
        if child.type == "template_substitution"
    ]
    segments = []
    cursor = 1  # skip opening backtick
    for sub_start, sub_end in substitutions:
        segments.append((cursor, sub_start))
        cursor = sub_end
    segments.append((cursor, len(raw) - 1))  # skip closing backtick

    replacements = []

    def add(local_start, local_end, value):
        byte_start = start + len(raw[:local_start].encode("utf-8"))
        byte_end = start + len(raw[:local_end].encode("utf-8"))
        replacements.append((byte_start, byte_end, value.encode("utf-8")))

    for seg_start, seg_end in segments:
        segment = raw[seg_start:seg_end]

        def text_repl(match: re.Match):
            value = match.group(1).strip()
            if not safe_key(value):
                return match.group(0)
            return f">${{t({quote(value)})}}<"

        def attr_repl(match: re.Match):
            name, value = match.group(1), match.group(2)
            if not safe_key(value):
                return match.group(0)
            return f'{name}="${{t({quote(value)})}}"'

        new_segment = TEXT_NODE.sub(text_repl, segment)
        new_segment = ATTR.sub(attr_repl, new_segment)
        if new_segment != segment:
            add(seg_start, seg_end, new_segment)
    return replacements


def transform_html_string(source: bytes, node):
    raw = text_of(source, node)
    content = raw[1:-1].replace("${", "\\${").replace("`", "\\`")

    def text_repl(match: re.Match):
        value = match.group(1).strip()
        if not safe_key(value):
            return match.group(0)
        return f">${{t({quote(value)})}}<"

    def attr_repl(match: re.Match):
        name, value = match.group(1), match.group(2)
        if not safe_key(value):
            return match.group(0)
        return f'{name}="${{t({quote(value)})}}"'

    new_content = TEXT_NODE.sub(text_repl, content)
    new_content = ATTR.sub(attr_repl, new_content)
    if new_content == content:
        return None
    return ("`" + new_content + "`").encode("utf-8")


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
            elif safe_key(value) and is_ui_string(source, node):
                replacements.append((node.start_byte, node.end_byte, f"t({quote(value)})".encode("utf-8")))
        elif node.type == "template_string":
            replacements.extend(transform_template(source, node))
        stack.extend(reversed(node.named_children))

    # Apply from the end so earlier byte offsets stay valid.
    for start, end, value in sorted(replacements, reverse=True):
        source = source[:start] + value + source[end:]
    path.write_bytes(source)
    print(f"{path.name}: {len(replacements)} replacements")


def main() -> None:
    transform(ROOT / "static/mail/inbox/inbox.js")


if __name__ == "__main__":
    main()
