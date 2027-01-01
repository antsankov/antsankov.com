---
title: {{ .Title | jsonify }}
description: {{ (or .Description .Summary site.Params.description | plainify | htmlUnescape | strings.TrimSpace) | jsonify }}
canonical_url: {{ (.OutputFormats.Get "HTML").Permalink }}
author: Alex Tsankov
{{ with .Lastmod }}last_updated: {{ .Format "2006-01-02" }}{{ end }}
---

{{ partial "article-reader-markdown.html" . | htmlUnescape }}

## About the author

{{ site.Data.profile.name }} is an {{ site.Data.profile.about }} See his [professional profile](https://antsankov.com/index.md) and [LinkedIn](https://www.linkedin.com/in/antsankov/).

## Sitemap

See the full [sitemap](https://antsankov.com/sitemap.md) for all pages.
