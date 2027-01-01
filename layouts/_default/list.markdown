---
title: {{ .Title | jsonify }}
description: {{ (or .Description site.Params.description | plainify | htmlUnescape | strings.TrimSpace) | jsonify }}
canonical_url: {{ (.OutputFormats.Get "HTML").Permalink }}
{{ with .Lastmod }}last_updated: {{ .Format "2006-01-02" }}{{ end }}
---

# {{ .Title }}

{{ .RawContent }}

## Pages

{{ range .RegularPages.ByDate.Reverse -}}
- [{{ .Title }}]({{ (.OutputFormats.Get "Markdown").Permalink }}) — {{ or .Description (.Summary | plainify) }}
{{ end }}

## Sitemap

See the full [sitemap](https://antsankov.com/sitemap.md) for all pages.
