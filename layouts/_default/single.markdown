---
title: {{ .Title | jsonify }}
description: {{ (or .Description .Summary site.Params.description | plainify | htmlUnescape | strings.TrimSpace) | jsonify }}
canonical_url: {{ (.OutputFormats.Get "HTML").Permalink }}
author: Alex Tsankov
{{ with .Lastmod }}last_updated: {{ .Format "2006-01-02" }}{{ end }}
---

{{ partial "article-reader-markdown.html" . | htmlUnescape }}

## About the author

Alex Tsankov is a senior site reliability and software engineer specializing in infrastructure and platforms for scientific, financial, and legal systems. See his [professional profile](https://antsankov.com/index.md) and [LinkedIn](https://www.linkedin.com/in/antsankov/).

## Sitemap

See the full [sitemap](https://antsankov.com/sitemap.md) for all pages.
