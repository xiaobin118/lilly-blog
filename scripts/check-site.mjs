import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, sep } from 'node:path';

const base = new URL('https://xiaobin118.github.io/lilly-blog/');
const read = path => readFileSync(path, 'utf8');
const output = path => read('dist/' + path);
const files = dir => readdirSync(dir, { recursive: true }).map(path => path.split(sep).join('/'));
const legacy = JSON.parse(read('src/legacy.json'));
const posts = [];

// Check the files Astro's collection glob could silently skip. Astro validates the metadata schema.
const source = 'src/content/posts';
for (const file of files(source).filter(name => /\.md$/i.test(name))) {
  const slug = file.match(/^[a-z0-9-]+\/([a-z0-9-]+)\.md$/)?.[1];
  assert(slug, `Expected <category>/<slug>.md: ${file}`);
  const path = join(source, file);
  const body = read(path).replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '');
  assert(body.trim(), `Empty post: ${file}`);
  const prose = body.replace(/^```[\s\S]*?^```|`[^`\n]*`/gm, '');
  for (const [, image] of prose.matchAll(/!\[[^\]\n]*\]\(([^)\s]+)\)/g)) {
    if (/^(?:\w+:|\/)/.test(image)) continue;
    const asset = join(dirname(path), decodeURIComponent(image.split(/[?#]/)[0]));
    assert(statSync(asset, { throwIfNoEntry: false })?.isFile(), `${file}: missing image ${image}`);
  }
  posts.push(`post/${slug}/`);
}
assert(posts.length, 'No posts found');
const pages = ['', 'about/', 'projects/', 'blog/', ...posts];
const index = JSON.parse(output('pagefind/pagefind-entry.json'));
assert.equal(index.languages['zh-cn']?.page_count, posts.length, 'Search index must cover all articles');
const urls = routes => routes.map(path => base.href + path).sort();
const locations = [...output('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const links = [...output('rss.xml').matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>/g)].map(m => m[1]);
assert.deepEqual(locations.sort(), urls(pages), 'Sitemap must list exactly the canonical pages');
assert.deepEqual(links.sort(), urls(posts), 'RSS must list each post once');

const blog = output('blog/index.html');
for (const page of pages) {
  const html = output(page + 'index.html');
  assert(html.includes(`rel="canonical" href="${base.href}${page}"`), `${page}: incorrect canonical`);
  assert(/<meta name="description" content="[^"]+"/.test(html), `${page}: missing description`);
  const image = html.match(/property="og:image" content="([^"]+)"/)?.[1];
  assert(image?.startsWith(base.href), `${page}: missing local Open Graph URL`);
  assert(statSync('dist/' + image.slice(base.href.length)).size, `${page}: empty Open Graph image`);
  if (page.startsWith('post/')) {
    assert.equal(image, base.href + 'og/' + page.split('/')[1] + '.jpg', page);
    assert(html.includes('data-pagefind-body'), `${page}: missing search scope`);
    assert(blog.includes(`href="${base.pathname}${page}"`), `${page}: missing from blog`);
    assert(html.includes('BlogPosting') && /<h1\b/.test(html), `${page}: missing article markup`);
  }
}
for (const [route, to] of Object.entries(legacy)) {
  assert(output(route + '/index.html').includes(`content="0;url=${base.pathname}${to}"`), `Broken redirect: ${route}`);
}

// Resolve local URLs as a browser would, including relative paths and encoded filenames.
const built = new Set(files('dist'));
for (const file of built) {
  if (!file.endsWith('.html')) continue;
  const html = output(file).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  for (const [, attr, value] of html.matchAll(/\s(href|src|srcset|action)="([^"]+)"/g)) {
    const refs = attr === 'srcset' ? value.split(',').map(s => s.trim().split(/\s/)[0]) : [value];
    for (const ref of refs) {
      const url = new URL(ref, new URL(file, base));
      if (url.origin !== base.origin) continue;
      assert(url.pathname.startsWith(base.pathname), `${file}: outside deployed base: ${ref}`);
      const path = decodeURIComponent(url.pathname.slice(base.pathname.length));
      const target = url.pathname.endsWith('/') ? path + 'index.html' : path;
      assert(built.has(target), `${file}: missing target ${ref}`);
      if (url.hash && target.endsWith('.html')) {
        const id = decodeURIComponent(url.hash.slice(1));
        const destination = target === file ? html : output(target);
        assert(destination.includes(`id="${id}"`), `${file}: missing anchor ${ref}`);
      }
    }
  }
}
console.log(`Verified ${posts.length} posts, ${pages.length} canonical pages, ${Object.keys(legacy).length} redirects, RSS, sitemap, images and internal links.`);
