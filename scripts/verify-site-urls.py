"""Check generated canonical, Open Graph, JSON-LD, and sitemap URLs before upload."""

import argparse
import json
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit


SITE_HOST = "antsankov.com"


def verify(build_dir):
    errors = []
    checked = 0

    def check_url(value, source):
        nonlocal checked
        parsed = urlsplit(value)
        if parsed.hostname in (SITE_HOST, "www." + SITE_HOST):
            checked += 1
            if parsed.scheme != "https" or parsed.netloc != SITE_HOST:
                errors.append(f"{source}: noncanonical site URL {value}")

    def check_schema(value, source):
        if isinstance(value, dict):
            for key, item in value.items():
                check_schema(item, f"{source}.{key}")
        elif isinstance(value, list):
            for index, item in enumerate(value):
                check_schema(item, f"{source}[{index}]")
        elif isinstance(value, str) and value.startswith(("http://", "https://")):
            check_url(value, source)

    class MetadataParser(HTMLParser):
        def __init__(self, source):
            super().__init__()
            self.source = source
            self.schema_parts = None

        def handle_starttag(self, tag, attrs):
            attrs = dict(attrs)
            if tag == "link" and "canonical" in attrs.get("rel", "").split():
                check_url(attrs.get("href", ""), f"{self.source}: canonical")
            elif tag == "meta" and attrs.get("property") == "og:url":
                check_url(attrs.get("content", ""), f"{self.source}: og:url")
            elif tag == "script" and attrs.get("type") == "application/ld+json":
                self.schema_parts = []

        def handle_data(self, data):
            if self.schema_parts is not None:
                self.schema_parts.append(data)

        def handle_endtag(self, tag):
            if tag == "script" and self.schema_parts is not None:
                try:
                    check_schema(json.loads("".join(self.schema_parts)), f"{self.source}: JSON-LD")
                except json.JSONDecodeError as error:
                    errors.append(f"{self.source}: invalid JSON-LD: {error}")
                self.schema_parts = None

    homepage = build_dir / "index.html"
    if not homepage.is_file():
        errors.append(f"Missing generated homepage: {homepage}")
    for file in sorted(build_dir.rglob("*.html")):
        parser = MetadataParser(file.relative_to(build_dir))
        parser.feed(file.read_text())
        parser.close()

    sitemap = build_dir / "sitemap.xml"
    if not sitemap.is_file():
        errors.append(f"Missing generated sitemap: {sitemap}")
    else:
        for element in ET.parse(sitemap).iter():
            if element.tag.endswith("}loc") or element.tag == "loc":
                check_url(element.text or "", "sitemap.xml")

    if not checked:
        errors.append("No site metadata URLs were found to verify.")
    if errors:
        print("HTTPS URL verification failed:", file=sys.stderr)
        for error in errors[:20]:
            print(f"- {error}", file=sys.stderr)
        if len(errors) > 20:
            print(f"- ... and {len(errors) - 20} more errors", file=sys.stderr)
        return 1
    print(f"Verified {checked} canonical HTTPS site URLs in HTML metadata, JSON-LD, and sitemap.")
    return 0


if __name__ == "__main__":
    arguments = argparse.ArgumentParser(description=__doc__)
    arguments.add_argument("build_dir", type=Path)
    sys.exit(verify(arguments.parse_args().build_dir))
