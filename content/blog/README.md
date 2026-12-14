# Articles

One folder per article, one file per language: `content/blog/<slug>/pt.md`. The folder name is the address: `www.datawise.pt/<slug>`.

`pt.md` is required. Add `en.md` or `es.md` only with a real translation: without it, the English and Spanish addresses go to the Portuguese article.

```markdown
---
title: "Title of the article, up to about 60 characters"
subtitle: "Optional line under the title"
description: "One or two sentences for the cards and the search results, up to about 155 characters"
category: Serviços
publishedAt: 2026-12-14
updatedAt: 2027-01-10
cover: /images/blog/slug.webp
tags: ["optional"]
---

First paragraph with the answer.

## Section
```

- `category`: `Serviços`, `Setores`, `Casos de Sucesso` or `Legal`.
- `updatedAt`: only after a real change to the text.
- `cover`: file in `public/images/blog/`, landscape, at least 1200 px wide.
- Start sections at `##`; the page title is already the `#`. The sections become the table of contents.
- Links to our own pages are relative: `[Controlo Financeiro](/datawise-os/financeiro)`.
- A section `## Perguntas frequentes` (`Frequently asked questions`, `Preguntas frecuentes`) with one `###` per question becomes FAQ structured data for search engines and AI assistants. Answer in the first sentence.
- `Legal` texts are marked as plain pages, not blog posts.

A missing field, unknown category or missing cover stops the build with the name of the file. The blog, the sitemap and the redirects update by themselves.
