# Lib

Shared utilities, data, and integrations.

## /articles.ts
Reads the articles in `content/blog/` and checks their headers; a wrong header stops the build.
- `getArticles(locale)` - summaries, newest first, in Portuguese when there is no translation
- `getArticle(slug, locale)` - one article with its body, or null
- `getArticleLocales(slug)` - languages an article is written in

## /articleFiles.js
Lists the article files. Plain JavaScript because `next.config.js` uses it for the redirects.

## /hooks/useScrollTracking.ts
Analytics hooks for scroll depth tracking:
- `useScrollTracking()` - single depth
- `useScrollToBottom()` - bottom reached
- `useMultipleScrollDepths()` - multiple thresholds

## /utils/date.ts
Date formatting utility for blog posts.

## /data/ContactData.ts
Centralized contact information (email, phone, address, social links).
