'use strict';
const fs = require('fs');
const upath = require('upath');

const siteUrl = 'https://cameronbrooks.net/';
const distPath = upath.resolve(upath.dirname(__filename), '../dist');

const pages = fs.readdirSync(distPath).filter(f => f.endsWith('.html')).sort();
if (pages.length === 0) {
    console.error('### ERROR: no pages in dist/; run the pug build first');
    process.exit(1);
}

const urls = pages
    .map(f => `    <url><loc>${siteUrl}${f === 'index.html' ? '' : f}</loc></url>`)
    .join('\n');

fs.writeFileSync(upath.join(distPath, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`);
fs.writeFileSync(upath.join(distPath, 'robots.txt'), `Sitemap: ${siteUrl}sitemap.xml\n`);
console.log(`### INFO: Wrote sitemap.xml with ${pages.length} pages`);
