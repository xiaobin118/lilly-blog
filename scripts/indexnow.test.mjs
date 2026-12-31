import assert from 'node:assert/strict';
import test from 'node:test';
import { indexNow } from './indexnow.mjs';

const key = 'test-key-123';
const base = 'https://xiaobin118.github.io/lilly-blog/';
const post = 'src/content/posts/ai/example.md';

test('skip unconfigured or unrelated changes and reject invalid keys', async () => {
  await indexNow(undefined, post, assert.fail);
  await indexNow(key, 'README.md\nsrc/legacy.json', assert.fail);
  await assert.rejects(indexNow('../invalid', null, assert.fail), /Invalid INDEXNOW_KEY/);
});

test('never notify when the published proof is missing or stale', async () => {
  await assert.rejects(indexNow(key, post, async (_, options) => {
    assert.equal(options.method, undefined);
    return new Response('old-key');
  }), /not available/);
});

test('a rename notifies both URLs, deduplicating related pages and images', async () => {
  const files = [post, 'src/content/posts/ai/example/图.png', 'src/content/posts/cpp/next.md',
    'src/projects.json', 'src/pages/about.astro', 'src/pages/404.astro'].join('\n');
  const calls = [];
  await indexNow(key, files, async (url, options) => {
    calls.push([url, options]);
    return options.method === 'POST' ? new Response(null, { status: 202 }) : new Response(key);
  });
  const keyLocation = base + key + '.txt';
  assert.equal(calls.length, 2);
  assert.equal(calls[0][0], keyLocation);
  assert.equal(calls[1][0], 'https://api.indexnow.org/indexnow');
  assert.deepEqual(JSON.parse(calls[1][1].body), {
    host: 'xiaobin118.github.io', key, keyLocation,
    urlList: ['post/example/', '', 'blog/', 'post/next/', 'projects/', 'about/'].map(path => base + path),
  });
});
