# Lib

Shared utilities, data, and integrations.

## /articles.ts
Reads the articles in `content/blog/` and checks their headers; a wrong header stops the build.
- `getArticles(locale)` - summaries, newest first, in Portuguese when there is no translation
- `getArticle(slug, locale)` - one article with its body, or null
- `getArticleLocales(slug)` - languages an article is written in

## /articleFiles.js
Lists the article files. Plain JavaScript because `next.config.js` uses it for the redirects.

## /consent.ts
Loads Tag Manager only after the visitor accepts statistics or marketing cookies (Google Consent Mode v2).
The tags in GTM-KP2R8PR wait for the event `cookie_consent_update` and require `analytics_storage` or `ad_storage`.
Keep the category names and that event in step with the container.

## /cal.ts
Opens the Cal.com booking popup from `NEXT_PUBLIC_CAL_URL`. The embed script loads only on the first booking request.
A finished booking sends the GTM event `booking_scheduled`, without the visitor's details.

## /hooks/useScrollTracking.ts
Analytics hooks for scroll depth tracking:
- `useScrollTracking()` - single depth
- `useScrollToBottom()` - bottom reached
- `useMultipleScrollDepths()` - multiple thresholds

## /utils/date.ts
Date formatting utility for blog posts.

## /data/ContactData.ts
Centralized contact information (email, phone, address, social links).
