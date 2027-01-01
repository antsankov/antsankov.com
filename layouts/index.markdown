---
title: {{ partial "profile-title.html" . | jsonify }}
description: {{ site.Data.profile.about | jsonify }}
canonical_url: https://antsankov.com/
last_updated: "2027-01-01"
---

{{ partial "profile-markdown.html" . }}
