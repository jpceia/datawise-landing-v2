/**
 * Which article files exist. Plain CommonJS with no dependencies, because `next.config.js` also needs it.
 * An article is `content/blog/<slug>/<locale>.md`.
 */
const fs = require('fs');
const path = require('path');

const ARTICLES_DIR = path.join(process.cwd(), 'content', 'blog');

/** Language every article must have. The others are optional translations. */
const SOURCE_LOCALE = 'pt';

/** @returns {{slug: string, locales: string[]}[]} */
function listArticleFiles() {
  return fs.readdirSync(ARTICLES_DIR, {withFileTypes: true})
    .filter(entry => entry.isDirectory())
    .map(({name}) => {
      const locales = fs.readdirSync(path.join(ARTICLES_DIR, name))
        .filter(file => file.endsWith('.md'))
        .map(file => file.slice(0, -3));
      if (!locales.includes(SOURCE_LOCALE)) {
        throw new Error(`content/blog/${name}: ${SOURCE_LOCALE}.md is missing`);
      }
      return {slug: name, locales};
    });
}

module.exports = {ARTICLES_DIR, SOURCE_LOCALE, listArticleFiles};
